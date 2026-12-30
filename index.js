/** Host: conversation rewind, file pre-images, pause gate and safe edit boundaries. */
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { homedir } from 'node:os'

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
// DSH events are immutable, contiguous and append-only within a Session instance.
// Never cache the event log, text or file contents. A new instance starts cold.
const ledgers=new WeakMap()
function scanEvent(session,index,e) {
  const s=index.state, seq=Number(e.seq)
  if(seq!==index.next) throw Error('Incomplete session log')
  index.next++
  if(e.type==='turn/start') {
    s.turn=s.last=e.data.turn;s.first=true;s.edge=null
  } else if(e.type==='turn/end') {
    if(s.opening)s.opening.outcome=e.data.reason?.kind
    s.turn=0;s.first=false;s.edge=s.opening=null
  } else if(e.type==='developer/message' && e.surfaceOp?.op==='replace' &&
    session.isOwnSeq(seq) && e.data.turn===s.turn && e.data.message?.source?.kind==='chat-extras-edit') {
    const {from,through,nextId,operationId,requestHash}=e.data.message.source
    s.edge={from,through,nextId,operationId,requestHash,start:Number(e.surfaceOp.startSeq)}
  } else if(e.type==='user/message' && e.data.source?.kind==='user') {
    const first=s.first
    s.first=false
    if(e.surfaceOp!=='append')return
    const {id,content}=e.data
    const editable=first && s.turn>0 && session.isOwnSeq(seq) && content.every(supportedPart)
    const row={seq,messageId:id,turn:s.turn,editable,depth:0}
    index.rows.set(seq,row)
    if(first)s.opening=row
    const edge=s.edge,prev=edge && index.rows.get(edge.start)
    if(editable && prev?.editable && prev.seq<seq && prev.turn===edge.from && (!edge.nextId||edge.nextId===id)){
      row.parent=prev;row.depth=prev.depth+1
      if(edge.operationId && edge.nextId===id)index.receipts.set(edge.operationId,{
        hash:edge.requestHash,original:prev.messageId,
        result:{ok:true,sessionId:session.id,messageId:id,from:edge.from,through:edge.through}
      })
    }
  }
}
async function ledgerFor(session) {
  // Join concurrent readers (including adjacent-version prefetch) rather than
  // racing two folds over the same tail. Never publish a partial fold.
  for(;;) {
    const end=Number(session.seq)
    let index=ledgers.get(session)
    if(index?.loading){await index.loading;continue}
    if(!index || end<index.next || index.prefix!==session.inheritedEventCount){
      index={prefix:session.inheritedEventCount,next:0,rows:new Map(),receipts:new Map(),state:{turn:0,last:0}}
      ledgers.set(session,index)
    }
    if(index.next===end)return index
    index.loading=(async()=>{
      while(index.next<end){
        const stop=Math.min(end,index.next+1024)
        const events=await session.readEvents(index.next,stop)
        for(const e of events)scanEvent(session,index,e)
        if(index.next!==stop)throw Error('Incomplete session log')
      }
    })()
    try{await index.loading}
    catch(e){ledgers.delete(session);throw e}
    finally{index.loading=null}
    if(index.next===Number(session.seq))return index
  }
}
function priorAt(row,offset) {
  if(!Number.isSafeInteger(offset)||offset<0||offset>=row.depth)return
  for(let i=0;i<=offset;i++)row=row.parent
  return row
}
function visibleRows(session,index) {
  // Re-evaluate surface membership after a rewind, compression, or replacement.
  const nodes=session.surface.nodes
  const visible=[]
  for(const n of nodes){
    const row=index.rows.get(Number(n))
    if(row)visible.push(row)
  }
  return visible
}
async function promptParts(session,row) {
  const [event]=await session.readEvents(row.seq,row.seq+1)
  if(event?.type!=='user/message'||event.data.id!==row.messageId||Number(event.seq)!==row.seq){
    ledgers.delete(session);throw Error('Stale message index')
  }
  return event.data.content
}
async function readPrompts(session, requestedId, offset=null) {
  const index=await ledgerFor(session),revision=index.next
  const visible=visibleRows(session,index)
  if(!requestedId){
    // The separate rewind picker requires the original text, not edit history.
    const candidates=[]
    for(const row of visible.reverse()){
      const text=textOf(await promptParts(session,row))
      if(text.trim())candidates.push({seq:row.seq,messageId:row.messageId,turn:row.turn,text,title:text.trim().split('\n')[0].slice(0,80)})
    }
    return {candidates,revision}
  }
  const at=visible.findIndex(r=>r.messageId===requestedId)
  if(at<0)return {candidates:[],revision}
  const row=visible[at]
  if(!row.editable)return {candidates:[{messageId:requestedId,editable:false}],revision}
  const chosen=offset===null?row:priorAt(row,offset)
  if(!chosen)return {candidates:[],revision}
  const parts=await promptParts(session,chosen)
  if(session.seq!==revision)return {candidates:[],revision}
  if(offset!==null)return {revision,candidates:[{messageId:chosen.messageId,parts}]}
  const later=new Set()
  for(let i=at+1;i<visible.length;i++)if(visible[i].turn>row.turn)later.add(visible[i].turn)
  const item={messageId:row.messageId,seq:row.seq,turn:row.turn,editable:true,parts,
    historyCount:row.depth,impactCount:later.size,outcome:row.outcome,lastTurn:index.state.last}
  return {candidates:[item],revision}
}
// One live submission per session. Completed receipts are reconstructed from
// the matched replace+user pair, never from the draft, timestamps or text.
const operationPattern=/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i
const inFlight=new WeakMap(), declines=new WeakMap()
function requestHash(b) {
  return createHash('sha256').update(JSON.stringify([b.sessionId,b.messageId,b.seq,b.revision,
    b.baseId??b.messageId,b.texts??[b.text],b.removed??[],b.receipts??[],b.positions??[]])).digest('hex')
}
function rejectOperation(session,op,error){
  if(op.staged){
    try{dropPosition(session.id,op.staged.key,op.staged.value)}catch{}
    delete op.staged
  }
  let entries=declines.get(session)
  if(!entries)declines.set(session,entries=new Map())
  entries.set(op.id,{...op,error})
  if(entries.size>128)entries.delete(entries.keys().next().value)
}
function operationResult(session,index,op) {
  const committed=index.receipts.get(op.id)
  const pendingOp=inFlight.get(session)
  const live=pendingOp?.id===op.id?pendingOp:null
  const known=committed||live||declines.get(session)?.get(op.id)
  if(!known)return null
  if(known.original!==op.original || (op.hash && known.hash!==op.hash))return {ok:false,error:'operation-conflict'}
  if(committed)return committed.result
  return {ok:false,error:live?'pending':known.error}
}
import { readFile, readdir } from "node:fs/promises"
// Plugin-private sidecar. Only coordinates, origin and review flags go here.
// A missing/corrupt index never prevents a chat from opening.
function indexFile(key) {
  if(typeof key!=='string'||key.length>768||!/^dsh\.(?:note|sent-notes|review)\.[\w.:-]+$/.test(key)) throw Error('invalid index key')
  const digest=createHash('sha256').update(key).digest('hex')
  return join(dirname(storeDir()),'positions',digest.slice(0,2),digest+'.json')
}
function validatePosition(key,data) {
  if(typeof key!=='string') return false
  const id=v=>typeof v==='string' && /^[\w.:-]{1,768}$/.test(v)
  const uint=v=>Number.isSafeInteger(v)&&v>=0
  const anchor=a=>a && typeof a.key==='string' && a.key.length<=1024 && uint(a.index) &&
    uint(a.from)&&uint(a.to)&&a.to>a.from && (!a.sourceId||id(a.sourceId)) &&
    Object.keys(a).every(k=>['key','part','index','from','to','occurrence','sourceId','seq','turn','before','after'].includes(k)) &&
    Object.values(a).every(v=>uint(v)||typeof v==='string'&&v.length<=1024)
  if(key.startsWith('dsh.review.')) return typeof data==='boolean'
  if(key.startsWith('dsh.note.')) return anchor(data)
  return Array.isArray(data) && data.every(r=>r && id(r.id) && (!r.sourceId||id(r.sourceId)) &&
    ['main','side','forward','back'].includes(r.route) && (!r.anchor||anchor(r.anchor)) &&
    Object.keys(r).every(k=>['id','route','sourceId','anchor'].includes(k)))
}
function storeIndex(key,data) {
  const file=indexFile(key)
  if(!validatePosition(key,data)) throw Error('invalid position')
  mkdirSync(dirname(file),{recursive:true,mode:0o700})
  const temp=file+'.'+randomUUID()
  try {
    writeFileSync(temp,JSON.stringify(data),{mode:0o600,flag:'wx'})
    renameSync(temp,file)
  } finally {rmSync(temp,{force:true})}
}
function getIndex(key) {
  const file=indexFile(key)
  try {
    const data=JSON.parse(readFileSync(file,'utf8'))
    if(validatePosition(key,data)) return data
  } catch {}
  return null
}

// v2: one file per owning session, not per source. Cross-chat sent notes
// contain their own anchor, so removing an origin cannot orphan a live copy.
// Unknown legacy hashes have no provable owner. Read but never sweep them.
function ownerFile(owner){
  if(typeof owner!=='string'||!/^[-\w.:]{1,256}$/.test(owner))throw Error('invalid position owner')
  return join(dirname(storeDir()),'positions','sessions',createHash('sha256').update(owner).digest('hex')+'.json')
}
function readBucket(owner){
  const file=ownerFile(owner)
  try{
    const b=JSON.parse(readFileSync(file,'utf8'))
    if(b.schema!==2||b.owner!==owner||!b.entries||typeof b.entries!=='object'||Array.isArray(b.entries))throw Error('Unreadable position group')
    return b
  }catch(e){
    if(e.code!=='ENOENT')throw e
    return {schema:2,owner,entries:{}}
  }
}
function writeBucket(b){
  const file=ownerFile(b.owner)
  if(!Object.keys(b.entries).length){rmSync(file,{force:true});return}
  mkdirSync(dirname(file),{recursive:true,mode:0o700})
  const temp=file+'.'+randomUUID()
  try{
    writeFileSync(temp,JSON.stringify(b),{mode:0o600,flag:'wx'})
    renameSync(temp,file)
  }finally{rmSync(temp,{force:true})}
}
function positionMatches(key,owner){
  return typeof key==='string' && key.length<=768 && /^dsh\.(?:note|sent-notes|review)\.[\w.:-]+$/.test(key)
    && (key.startsWith('dsh.note.')||key.startsWith('dsh.sent-notes.'+owner+'.')||key.startsWith('dsh.review.'+owner+'.'))
}
function putPosition(owner,key,value){
  if(!owner)return storeIndex(key,value)
  if(!positionMatches(key,owner)||!validatePosition(key,value))throw Error('invalid position')
  const b=readBucket(owner)
  b.entries[key]=value
  delete b.missingSince
  writeBucket(b)
}
function readPositions(keys,owners){
  const groups=new Map()
  return keys.map((k,i)=>{
    const owner=owners?.[i]
    if(owner && positionMatches(k,owner)){
      if(!groups.has(owner)){
        try{groups.set(owner,readBucket(owner))}catch{groups.set(owner,null)}
      }
      const v=groups.get(owner)?.entries[k]
      if(v!=null && validatePosition(k,v))return v
    }
    return getIndex(k)
  })
}
function dropPosition(owner,key,expected){
  if(!positionMatches(key,owner))return false
  const b=readBucket(owner)
  if(!Object.hasOwn(b.entries,key)||JSON.stringify(b.entries[key])!==JSON.stringify(expected))return false
  // A sent copy with no embedded anchor can still depend on this draft key.
  if(key.startsWith('dsh.note.')){
    const id=key.slice('dsh.note.'.length)
    if(Object.values(b.entries).some(v=>Array.isArray(v)&&v.some(r=>r.id===id&&!r.anchor)))return false
  }
  delete b.entries[key]
  writeBucket(b)
  return true
}
const orphanDelay=7*86400000
async function sweepPositions(ctx,now=Date.now(),stopped=()=>false){
  const storage=ctx.get('sessionPersistence'), live=ctx.get('sessions')
  if(!storage?.stat||!storage.list||!live?.get)return
  const dir=join(dirname(storeDir()),'positions','sessions')
  if(!existsSync(dir))return
  const stored=await storage.list()
  if(!Array.isArray(stored)||stored.some(r=>!r.header?.id))return
  const retained=new Set(stored.map(r=>r.header.id))
  const files=await readdir(dir)
  for(const name of files) {
    if(stopped()||storage!==ctx.get('sessionPersistence'))return
    if(!/^[a-f\d]{64}\.json$/.test(name))continue
    try{
      const file=join(dir,name),raw=await readFile(file,'utf8'),b=JSON.parse(raw),owner=b.owner
      if(ownerFile(owner)!==file||b.schema!==2||!b.entries||!Object.entries(b.entries).every(([k,v])=>positionMatches(k,owner)&&validatePosition(k,v)))continue
      // Never infer deletion from an archive, a hidden list item, or session/disposed.
      // Require positive persistence evidence before starting a missing interval.
      if(retained.has(owner)){
        if(b.persisted && !b.missingSince)continue
        b.persisted=true;delete b.missingSince
      }else if(!b.persisted || live.get(owner) || await storage.stat(owner)!==undefined){
        if(!b.missingSince)continue
        delete b.missingSince
      }else if(!Number.isSafeInteger(b.missingSince))b.missingSince=now
      else if(now-b.missingSince>=orphanDelay && !live.get(owner))b.entries={}
      else continue
      // No await between revalidation and the atomic mutation.
      if(stopped()||storage!==ctx.get('sessionPersistence')||readFileSync(file,'utf8')!==raw)continue
      writeBucket(b)
    }catch{ /* Ambiguous ownership, unavailable store or corrupt file: keep. */ }
  }
}
function scheduleSweep(ctx){
  let stopped=false,timer
  async function run(){
    try{await sweepPositions(ctx,Date.now(),()=>stopped)}catch{}
    if(!stopped){timer=setTimeout(run,6*3600000);timer.unref?.()}
  }
  timer=setTimeout(run,60000);timer.unref?.()
  return ()=>{stopped=true;clearTimeout(timer)}
}
import { setupSidechat } from './sidechat.js'
export function apply(ctx) {
  const sidechatStatus = setupSidechat(ctx)
  ctx.effect(()=>scheduleSweep(ctx),'chat-extras: collect confirmed orphan indexes')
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

  async function submitEdit(agent,body,op) {
    try {
      const result = await agent.runMaintenance(async signal => {
        const session = agent.session
        const index=await ledgerFor(session), revision=index.next
        const candidates=visibleRows(session,index)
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
        let added
        try {added=receipts.map(id=>uploads?.resolve(agent,id))}
        catch {return {ok:false,error:'upload'}}
        if(added.some(p=>!supportedPart(p)||p.type==='text')) return {ok:false,error:'upload'}
        let base=target
        while(base && body.baseId!=null && base.messageId!==body.baseId)base=base.parent
        if(!base)return {ok:false,error:'stale'}
        const parts=await promptParts(session,base)
        if(session.seq!==revision || ctx.get('agents').get(agent.id)!==agent)return {ok:false,error:'stale'}
        let content=rebuildContent(parts,body,added)
        if(!content) return {ok:false,error:'invalid'}
        if(added.length || base!==target) {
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
            if(storage?.isAttachmentError?.(error)) return {ok:false,error:'attachment',detail:error.message}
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
        if(signal.aborted || paused.has(body.sessionId) || agent.inbox.nextTurn.length || agent.inbox.nextStep.length)
          return {ok:false,error:'busy'}
        // Stage anchors before enqueueing, so a broken HTTP connection
        // after admission cannot separate an edit from its coordinates.
        // Unsubmitted records are not linked to a conversation by DSH.
        if(body.positions?.length) {
          const key='dsh.sent-notes.'+session.id+'.'+next.id
          if(!validatePosition(key,body.positions)) return {ok:false,error:'invalid'}
          putPosition(session.id,key,body.positions)
          op.staged={key,value:body.positions}
        }
        // Do not wait for admission inside runMaintenance: it owns the driver.
        let finish
        const admitted=new Promise(resolve=>{finish=resolve})
        const binding=uploads?.bindPrompt(agent,receipts,next.source.rpcId)
        pending.set(session,{id:next.id,baseId:base.messageId,from:target.turn,through:index.state.last,op,cut,finish})
        try {
          agent.followup(next)
          op.queued=true
          binding?.commit()
        } catch (error) { pending.delete(session); throw error }
        finally { binding?.[Symbol.dispose]() }
        return {admitted}
      })
      const outcome=result.admitted ? await result.admitted : result
      return outcome
    } catch (error) {
      if (/already has active work/.test(String(error))) return {ok:false,error:'busy'}
      throw error
    }
  }

  async function handler(req, res) {
    try {
      const url = new URL(req.url || '/', 'http://local')
      const path = url.pathname.slice(API_PREFIX.length) || '/'
      if(req.method==='GET' && path==='/sidechat')return send(res,200,{status:sidechatStatus()})

      if(req.method==='POST' && path==='/positions') {
        if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')) return send(res,415,{ok:false})
        const body=await readBody(req)
        res.setHeader('cache-control','no-store')
        if(Array.isArray(body.keys) && body.keys.length<=128)
          return send(res,200,{ok:true,values:readPositions(body.keys,body.owners)})
        if(body.retire===true){
          if(!body.owner||!body.key?.startsWith('dsh.note.')||!validatePosition(body.key,body.value))
            return send(res,400,{ok:false})
          return send(res,200,{ok:true,dropped:dropPosition(body.owner,body.key,body.value)})
        }
        if(!body.key || !validatePosition(body.key,body.value)) return send(res,400,{ok:false})
        putPosition(body.owner,body.key,body.value)
        return send(res,200,{ok:true})
      }

      if (req.method === 'GET' && path === '/candidates') {
        const sessionId = url.searchParams.get('sessionId') || ''
        const agent = await findAgent(sessionId)
        if (!agent) return send(res, 404, { ok: false, error: 'session not found' })
        const session = agent.session
        res.setHeader('cache-control','no-store')
        const { candidates, revision } = await readPrompts(session, url.searchParams.get('messageId'))
        return send(res, 200, { ok: true, candidates, revision, editUploads:true })
      }

      if(req.method==='GET' && (path==='/version'||path==='/edit-status')){
        res.setHeader('cache-control','no-store')
        const q=url.searchParams,sessionId=q.get('sessionId'),messageId=q.get('messageId')
        if(!sessionId||!messageId)return send(res,400,{ok:false,error:'invalid'})
        const agent=await findAgent(sessionId)
        if(!agent || agent.session.id!==sessionId)return send(res,404,{ok:false,error:'missing'})
        const session=agent.session
        if(path==='/version'){
          const offset=Number(q.get('index')),revision=Number(q.get('revision'))
          if(!q.has('index')||!Number.isSafeInteger(offset)||offset<0||!q.has('revision')||revision!==session.seq)
            return send(res,409,{ok:false,error:'stale'})
          const data=await readPrompts(session,messageId,offset)
          const version=data.candidates[0]
          if(revision!==session.seq||!version?.parts)return send(res,409,{ok:false,error:'stale'})
          return send(res,200,{ok:true,version})
        }
        const id=q.get('operationId')
        if(!operationPattern.test(id))return send(res,400,{ok:false,error:'invalid'})
        const ledger=await ledgerFor(session)
        const result=operationResult(session,ledger,{id,original:messageId})
        if(result)return send(res,200,result)
        // A missing receipt while the session is changing is not proof of rejection.
        const unchanged=agent.status==='idle' && !inFlight.has(session) && !pending.has(session)
          && q.has('revision') && Number(q.get('revision'))===session.seq
        return send(res,200,{ok:false,error:unchanged?'not-seen':'unknown'})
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
        if(!operationPattern.test(body.operationId))return send(res,400,{ok:false,error:'invalid'})
        const session=agent.session,op={id:body.operationId,original:body.messageId,hash:requestHash(body)}
        const ledger=await ledgerFor(session)
        const prior=operationResult(session,ledger,op)
        if(prior)return send(res,prior.ok?200:409,prior)
        if(inFlight.has(session) || agent.status!=='idle' || pending.has(session) || paused.has(body.sessionId))
          return send(res,409,{ok:false,error:'busy'})
        inFlight.set(session,op)
        try{
          const outcome=await submitEdit(agent,body,op)
          if(!outcome.ok)rejectOperation(session,op,outcome.error)
          return send(res,outcome.ok?200:409,outcome)
        }catch(error){
          // Once queued, an exception is not proof the message was rejected.
          if(!op.queued)rejectOperation(session,op,'not-admitted')
          throw error
        }finally{
          inFlight.delete(session)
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
    // Admit the claimed prompt together with the replacement. DSH validates
    // the entire batch before publishing either member. Retries use the
    // already committed surface, never a second copy of the prompt.
    edit.committed=true
    try {
      session.append([
        ['developer/message',{
          turn,step,message:{id:randomUUID(),role:'developer',content:[],source:{kind:'chat-extras-edit',from,through,nextId:edit.id,baseId:edit.baseId,operationId:edit.op.id,requestHash:edit.op.hash}},
        },{surfaceOp:{op:'replace',startSeq:cut[0],endSeq:cut.at(-1)},sourceEventSeqs:cut}],
        ['user/message',edit.prompt,{surfaceOp:'append'}],
      ])
    } catch(err) {
      settle(session,edit,{ok:false,error:'not-admitted'})
      throw err
    }
    return config
  }),'chat-extras: apply edit inside admitted step')

  // A launch can fail before turn/start (e.g. model selection). Do not
  // leave the request pending forever or prevent subsequent safe edits.
  ctx.effect(()=>ctx.on('agent/status',({agent,status})=>{
    if(status!=='idle' || !agent?.session) return
    const edit=pending.get(agent.session)
    if(edit) settle(agent.session,edit,{ok:false,error:'not-admitted'})
  }),'chat-extras: release unadmitted edit')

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
      const prompt=decision.messages.find(m=>m.id===edit.id)
      if(prompt.source?.kind!=='user' || decision.messages.some(m=>m!==prompt && m.source.kind==='user'))
        return {kind:'reject'}
      edit.turn=payload.turn;edit.step=payload.step;edit.prompt=prompt
      // Keep the driver responsible for context refresh. A runtime-context
      // slot is resolved by DSH itself and never emitted as an empty user turn.
      const messages=decision.messages.filter(m=>m!==prompt)
      if(!messages.length) messages.push({id:randomUUID(),role:'user',content:[],source:{kind:'runtime-context'}})
      return {...decision,messages}
    }
    return decision
  }), 'chat-extras: pause gate')

  // Before a file-mutating tool runs, snapshot the files it will touch.
  ctx.effect(() => ctx.on('tools/pre-execute', async (exec, next) => {
    try { capturePreimages(exec) } catch { /* snapshot is best effort; never block the tool */ }
    return next()
  }), 'chat-extras: pre-image capture')
}
