/** Host: conversation rewind, file pre-images, pause gate and safe edit boundaries. */
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { setupSidechat } from './sidechat.js'

export const name = 'chat-extras'
export const inject = ['webServer']

const API_PREFIX = '/chat-extras/api'
/** File pre-images used by 撤回; capped at 2 MiB per file (like Cline's blob budget). */
const MAX_PREIMAGE_BYTES = 2 * 1024 * 1024

function storeDir() {
  return join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'chat-extras', 'rewind')
}

function readRecords(sessionId) {
  try {
    const data = JSON.parse(readFileSync(join(storeDir(), sessionId + '.json'), 'utf8'))
    return Array.isArray(data.records) ? data.records : []
  } catch { return [] }
}

function writeRecords(sessionId, records) {
  try {
    mkdirSync(storeDir(), { recursive: true })
    writeFileSync(join(storeDir(), sessionId + '.json'), JSON.stringify({ records }))
  } catch { /* best effort */ }
}

/** The file paths a file-mutating tool call is about to touch. */
function pathsOf(exec) {
  const name = exec?.name
  const args = exec?.arguments || {}
  if (name === 'write' || name === 'edit') return typeof args.file_path === 'string' ? [args.file_path] : []
  if (name === 'apply_patch') {
    const input = String(args.input || '')
    const out = []
    for (const m of input.matchAll(/^\*\*\* (?:Update File|Add File|Delete File|Move to): (.+)$/gm)) out.push(m[1].trim())
    return out
  }
  return []
}

/** Snapshot the pre-edit content of every file this tool call will touch. */
function capturePreimages(exec) {
  const session = exec?.agent?.session
  if (!session) return
  const paths = pathsOf(exec)
  if (paths.length === 0) return
  const records = readRecords(session.id)
  const atSeq = Number(session.seq)
  const cwd = session.header?.cwd || process.cwd()
  let changed = false
  for (const raw of paths) {
    const file = isAbsolute(raw) ? raw : resolve(cwd, raw)
    if (records.some(r => r.atSeq === atSeq && r.path === file)) continue
    try {
      const size = existsSync(file) ? statSync(file).size : -1
      if (size > MAX_PREIMAGE_BYTES) continue
      const existed = size >= 0
      const base64 = existed ? readFileSync(file).toString('base64') : null
      records.push({ atSeq, path: file, existed, base64 })
      changed = true
    } catch { /* unreadable: skip */ }
  }
  if (changed) writeRecords(session.id, records)
}

/** Restore the files the agent changed from `seq` onward (earliest pre-image wins). */
function restorePreimages(session, seq) {
  const records = readRecords(session.id)
  const cut = records.filter(r => r.atSeq > seq)
  if (cut.length === 0) return 0
  const earliest = new Map()
  for (const r of cut.sort((a, b) => a.atSeq - b.atSeq)) if (!earliest.has(r.path)) earliest.set(r.path, r)
  let restored = 0
  for (const [file, r] of earliest) {
    try {
      if (r.existed) {
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, Buffer.from(r.base64 || '', 'base64'))
      } else {
        rmSync(file, { force: true })
      }
      restored++
    } catch { /* best effort */ }
  }
  writeRecords(session.id, records.filter(r => r.atSeq <= seq))
  return restored
}

/** A short plain-text rendering of a message's content blocks. */
function textOf(content) {
  if (!Array.isArray(content)) return ''
  return content.filter(block => block && block.type === 'text').map(block => block.text || '').join('\n')
}

function send(res, code, payload) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(payload))
}

async function readBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw === '' ? {} : JSON.parse(raw)
}

// Only a real, turn-opening prompt may replace a whole turn. Never edit
// inherited history or injected context. Only the requested message exposes
// its durable attachment descriptors, never file bytes or other message parts.
function supportedPart(part) {
  if(part?.type==='text') return typeof part.text==='string'
  return (part?.type==='file'||part?.type==='image') && typeof part.attachment?.attachmentId==='string'
}
function rebuildContent(original, body, additions=[]) {
  // The client can edit text and discard existing indexes, not supply new
  // attachment IDs, move files across sessions, or reorder the original parts.
  const count=original.filter(p=>p.type==='text').length
  const values=body.texts ?? (original.length===1 && count===1 ? [body.text] : null)
  const removed=body.removed ?? []
  if(!Array.isArray(values)||values.length!==Math.max(1,count)||values.some(v=>typeof v!=='string') ||
     !Array.isArray(removed)||removed.some(i=>!Number.isSafeInteger(i)||!original[i]||original[i].type==='text')) return null
  const result=[]
  let at=0
  for(const [i,part] of original.entries()) {
    if(part.type==='text') {
      const text=values[at++]
      if(text) result.push({...part,text})
    } else if(!removed.includes(i)) result.push(part)
  }
  if(count===0 && values[0]) result.push({type:'text',text:values[0]})
  // Additional parts come only from the host's session-bound upload service.
  // Keep original blocks in place and append to the end of the attachment rail.
  const position=result.findLastIndex(p=>p.type!=='text')+1
  result.splice(position,0,...additions)
  return result.some(p=>p.type!=='text'||p.text.trim()) ? result : null
}
async function readPrompts(session, requestedId) {
  const revision = Number(session.seq)
  const events = typeof session.readEvents === 'function'
    ? await session.readEvents(0, revision)
    : session.snapshotEvents(0, revision)
  const visible = new Set(session.surface.nodes.map(Number))
  const candidates = []
  let turn = 0, lastTurn = 0, first = false
  for (const e of events) {
    if (e.type === 'turn/start') { turn = lastTurn = e.data.turn; first = true }
    if (e.type === 'turn/end') { turn = 0; first = false }
    if (e.type !== 'user/message' || e.data.source?.kind !== 'user') continue
    const opening = first
    first = false
    if (!visible.has(Number(e.seq)) || e.surfaceOp !== 'append') continue
    const text = textOf(e.data.content)
    const selected=requestedId===e.data.id && typeof requestedId==='string'
    if(requestedId && !selected) continue
    if(!text.trim() && !(selected && e.data.content.some(p=>p.type==='file'||p.type==='image'))) continue
    const editable = opening && turn > 0 && session.isOwnSeq(e.seq) && e.data.content.every(supportedPart)
    candidates.push({ seq:Number(e.seq), messageId:e.data.id, turn, editable, text, title:text.trim().split('\n')[0].slice(0,80),
      ...(selected && editable ? {parts:e.data.content} : {}) })
  }
  for (const item of candidates) item.lastTurn = lastTurn
  return { candidates:candidates.reverse(), revision }
}

export function apply(ctx) {
  const sidechatStatus = setupSidechat(ctx)
  /** Paused sessions: sessionId -> Set<resolve>, released by /resume or a new user message. */
  const paused = new Map()
  const pauseWaiters = new Map()

  function pauseSession(sessionId) {
    if (!paused.has(sessionId)) paused.set(sessionId, new Set())
  }
  function resumeSession(sessionId) {
    const waiters = pauseWaiters.get(sessionId)
    if (waiters !== undefined) { for (const resolve of waiters) resolve(); waiters.clear() }
    pauseWaiters.delete(sessionId)
    paused.delete(sessionId)
  }

  async function findAgent(sessionId) {
    let agent = ctx.get('agents')?.get?.(sessionId)
    if (agent !== undefined && agent !== null) return agent
    const controller = ctx.get('sessionController')
    if (typeof controller?.resolveAgent === 'function') await controller.resolveAgent(sessionId)
    agent = ctx.get('agents')?.get?.(sessionId)
    return agent
  }

  async function handler(req, res) {
    try {
      const url = new URL(req.url || '/', 'http://local')
      const path = url.pathname.slice(API_PREFIX.length) || '/'

      if (req.method === 'GET' && path === '/sidechat') {
        return send(res, 200, { status: sidechatStatus() })
      }

      if (req.method === 'GET' && path === '/candidates') {
        const sessionId = url.searchParams.get('sessionId') || ''
        const agent = await findAgent(sessionId)
        if (!agent) return send(res, 404, { ok: false, error: 'session not found' })
        const session = agent.session
        const { candidates, revision } = await readPrompts(session, url.searchParams.get('messageId'))
        return send(res, 200, { ok: true, candidates, revision, editUploads:true })
      }

      if (req.method === 'POST' && path === '/edit') {
        if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return send(res, 415, { ok: false })
        const body = await readBody(req)
        if (!Number.isSafeInteger(body.seq) ||
            typeof body.messageId !== 'string' || typeof body.sessionId !== 'string' || !Number.isSafeInteger(body.revision)) {
          return send(res, 400, { ok: false, error: 'invalid' })
        }
        const agent = await findAgent(body.sessionId)
        if (!agent || agent.session.id !== body.sessionId) return send(res, 404, { ok: false, error: 'missing' })
        if (agent.status !== 'idle' || paused.has(body.sessionId)) return send(res, 409, { ok: false, error: 'busy' })
        try {
          const result = await agent.runMaintenance(async signal => {
            const session = agent.session
            const { candidates, revision } = await readPrompts(session, body.messageId)
            const target = candidates.find(c => c.seq === body.seq && c.messageId === body.messageId)
            if (signal.aborted || paused.has(body.sessionId) || agent.inbox.nextTurn.length || agent.inbox.nextStep.length) {
              return { ok:false, error:'busy' }
            }
            if (revision !== body.revision || session.seq !== revision || !target?.editable) return { ok:false, error:'stale' }
            const nodes = session.surface.nodes.map(Number)
            const start = nodes.indexOf(target.seq)
            if (start < 0) return { ok:false, error:'stale' }
            const cut = nodes.slice(start)
            const receipts=body.receipts ?? []
            if(!Array.isArray(receipts) || receipts.some(id=>typeof id!=='string' || !id) || new Set(receipts).size!==receipts.length)
              return {ok:false,error:'invalid'}
            const uploads=receipts.length ? ctx.get('fileUploads') : null
            const added=receipts.map(id=>uploads?.resolve(agent,id))
            if(added.some(p=>!supportedPart(p)||p.type==='text')) return {ok:false,error:'upload'}
            let content=rebuildContent(target.parts,body,added)
            if(!content) return {ok:false,error:'invalid'}
            if(added.length) {
              const storage=ctx.get('attachments')
              try {
                if(content.some(p=>p.type==='image')) {
                  const model=agent.model.current()
                  if(model) {
                    const info=await ctx.get('llm').resolveModelInfo(model.provider,model.model)
                    if(info.inputModalities && !info.inputModalities.includes('image')) return {ok:false,error:'imageModel'}
                  }
                }
                // Validate old and new images as one message, just like the native composer.
                content=await storage.admitPromptContent(content.map(p=>p.type==='image' && p.encodedBytes===undefined
                  ? {...p,encodedBytes:p.attachment.bytes} : p))
              } catch(error) {
                if(storage.isAttachmentError(error)) return {ok:false,error:'attachment',detail:error.message}
                throw error
              }
              if(signal.aborted || paused.has(body.sessionId) || agent.inbox.nextTurn.length || agent.inbox.nextStep.length)
                return {ok:false,error:'busy'}
              if(session.seq!==revision || ctx.get('agents').get(agent.id)!==agent) return {ok:false,error:'stale'}
            }
            const next = {
              id: randomUUID(), role: 'user', content,
              source: {kind:'user', rpcId:randomUUID()},
            }
            // Do not wait for admission inside runMaintenance: it owns the driver.
            let finish
            const admitted=new Promise(resolve=>{finish=resolve})
            const binding=uploads?.bindPrompt(agent,receipts,next.source.rpcId)
            pending.set(session,{id:next.id,from:target.turn,through:target.lastTurn,cut,finish})
            try {
              agent.followup(next)
              binding?.commit()
            } catch (error) { pending.delete(session); throw error }
            finally { binding?.[Symbol.dispose]() }
            return {admitted}
          })
          const outcome=result.admitted ? await result.admitted : result
          return send(res, outcome.ok ? 200 : 409, outcome)
        } catch (error) {
          if (/already has active work/.test(String(error))) return send(res, 409, {ok:false, error:'busy'})
          throw error
        }
      }

      if (req.method === 'POST' && path === '/pause') {
        const body = await readBody(req)
        const sessionId = String(body.sessionId || '')
        pauseSession(sessionId)
        return send(res, 200, { ok: true, paused: true })
      }

      if (req.method === 'POST' && path === '/resume') {
        const body = await readBody(req)
        const sessionId = String(body.sessionId || '')
        resumeSession(sessionId)
        return send(res, 200, { ok: true, paused: false })
      }

      if (req.method === 'GET' && path === '/pause-state') {
        const sessionId = url.searchParams.get('sessionId') || ''
        return send(res, 200, { ok: true, paused: paused.has(sessionId) })
      }

      if (req.method === 'POST' && path === '/rewind') {
        const body = await readBody(req)
        const sessionId = String(body.sessionId || '')
        const seq = Number(body.seq)
        const agent = await findAgent(sessionId)
        if (!agent) return send(res, 404, { ok: false, error: 'session not found' })
        const session = agent.session
        const nodes = session.surface.nodes.map(Number)
        const index = nodes.indexOf(seq)
        if (index < 0) return send(res, 409, { ok: false, error: '该消息已不在当前上下文中（可能已被压缩或撤回）' })
        if (index === 0) return send(res, 409, { ok: false, error: '不能撤回第一条消息' })
        const startSeq = nodes[index]
        const endSeq = nodes[nodes.length - 1]
        const shadowed = nodes.slice(index)
        const text = '[用户撤回了这段对话。以下内容从模型上下文中移除，请忽略之前与之相关的请求；只处理撤回之后的新消息。]'
        session.append('user/message', {
          id: randomUUID(),
          role: 'user',
          content: [{ type: 'text', text }],
          source: { kind: 'chat-extras-rewind', form: 'notice', summary: '用户撤回了对话' },
        }, { surfaceOp: { op: 'replace', startSeq, endSeq }, sourceEventSeqs: shadowed })
        await ctx.get('sessions')?.flush?.(session)
        const restoredFiles = restorePreimages(session, seq)
        return send(res, 200, { ok: true, removed: shadowed.length, restoredFiles })
      }

      return send(res, 404, { ok: false, error: 'not found' })
    } catch (error) {
      return send(res, 500, { ok: false, error: String(error?.message || error) })
    }
  }

  ctx.effect(() => ctx.webServer.register({ kind: 'prefix', path: API_PREFIX, auth: 'required', handler }), 'chat-extras: rewind api')

  // V4 validates developer/message against a live turn AND step on reopen.
  // Bind the cut to the exact prompt admitted by the driver. Never append it
  // during idle maintenance or re-enter append from a session/event observer.
  const pending=new WeakMap()
  function settle(session,edit,result) {
    pending.delete(session)
    edit.finish(result)
  }
  ctx.effect(()=>ctx.on('session/event',(session,event)=>{
    const edit=pending.get(session)
    if(!edit) return
    if(event.type==='user/message' && event.data.id===edit.id && edit.committed) {
      settle(session,edit,{ok:true,sessionId:session.id,messageId:edit.id,from:edit.from,through:edit.through})
    } else if(event.type==='turn/end') settle(session,edit,{ok:false,error:'not-admitted'})
  }),'chat-extras: edited prompt receipt')
  // On this DSH version the request waterfall is the first non-reentrant
  // hook inside step/start, before the model reads the new surface.
  ctx.effect(()=>ctx.on('agent/request',async ({agent,turn,step,signal},next)=>{
    const config=await next()
    const session=agent.session, edit=pending.get(session)
    if(!edit || edit.committed || edit.turn!==turn || edit.step!==step) return config
    signal.throwIfAborted()
    const {cut,from,through}=edit, nodes=session.surface.nodes.map(Number)
    const start=nodes.indexOf(cut[0])
    if(start<0 || nodes.length-start!==cut.length || cut.some((seq,i)=>seq!==nodes[start+i])) {
      settle(session,edit,{ok:false,error:'stale'})
      throw new Error('Edited message is no longer on the current surface')
    }
    session.append('developer/message',{
      turn,step,message:{id:randomUUID(),role:'developer',content:[],source:{kind:'chat-extras-edit',from,through}},
    },{surfaceOp:{op:'replace',startSeq:cut[0],endSeq:cut.at(-1)},sourceEventSeqs:cut})
    edit.committed=true
    return config
  }),'chat-extras: apply edit inside admitted step')

  // Pause at the step boundary: the pre-step waterfall only resolves on /resume
  // (or when the user sends a new message while paused — "continue").
  ctx.effect(() => ctx.on('agent/pre-step', async (payload, next) => {
    const session = payload?.agent?.session
    const sessionId = session?.id
    if (sessionId !== undefined && paused.has(sessionId)) {
      const hasUserInput = (payload.messages || []).some(m => m && m.role === 'user' && m.source?.kind === 'user')
      if (hasUserInput) {
        resumeSession(sessionId)
      } else {
        await new Promise(resolve => {
          let waiters = pauseWaiters.get(sessionId)
          if (waiters === undefined) { waiters = new Set(); pauseWaiters.set(sessionId, waiters) }
          waiters.add(resolve)
          if (payload.signal !== undefined) payload.signal.addEventListener('abort', resolve, { once: true })
        })
      }
    }
    const decision=await next()
    const edit=pending.get(session)
    if(edit && decision.kind==='enter' && decision.messages.some(m=>m.id===edit.id)) {
      edit.turn=payload.turn;edit.step=payload.step
    }
    return decision
  }), 'chat-extras: pause gate')

  // Before a file-mutating tool runs, snapshot the files it will touch.
  ctx.effect(() => ctx.on('tools/pre-execute', async (exec, next) => {
    try { capturePreimages(exec) } catch { /* snapshot is best effort; never block the tool */ }
    return next()
  }), 'chat-extras: pre-image capture')
}
