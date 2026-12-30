import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {apply} from '../index.js'

const makePrompt=(id,text)=>({type:'user/message',surfaceOp:'append',data:{id,role:'user',source:{kind:'user'},content:[{type:'text',text}]}})
function harness(mode='ok') {
  let handler
  const hooks={},events=[],nodes=[],batches=[]
  const add=e=>{
    events.push({...e,seq:events.length})
    if(e.surfaceOp)nodes.push(events.length-1)
  }
  for(let turn=1;turn<=3;turn++){
    add({type:'turn/start',data:{turn}})
    add(makePrompt('id'+turn,'same text'))
    add({type:'assistant/message',surfaceOp:'append',data:{message:{content:[{type:'text',text:'answer '+turn}]}}})
    add({type:'turn/end',data:{turn,reason:{kind:'completed'}}})
  }
  const session={id:'test',surface:{nodes},get seq(){return events.length},isOwnSeq:()=>true,
    readEvents:async(a,b)=>events.slice(a,b),append:batch=>{
      assert.equal(batch.length,2)
      assert.equal(batch[0][0],'developer/message')
      assert.equal(batch[1][0],'user/message')
      if(mode==='reject') throw Error('rejected before publication')
      batches.push(batch)
      nodes.splice(nodes.indexOf(batch[0][2].surfaceOp.startSeq))
      for(const [type,data,opts] of batch){add({type,data,...opts});hooks['session/event'](session,events.at(-1))}
    }}
  const signal=new AbortController().signal
  const agent={session,id:'test',status:'idle',inbox:{nextTurn:[],nextStep:[]},runMaintenance:job=>job(signal),
    followup:async message=>{
      add({type:'turn/start',data:{turn:4}})
      const context={agent,turn:4,step:1,signal,messages:[message]}
      const decision=await hooks['agent/pre-step'](context,async()=>({kind:'enter',messages:[message]}))
      assert.equal(decision.messages.some(m=>m.id===message.id),false)
      if(mode==='cancel'){hooks['session/event'](session,{type:'turn/end'});return}
      try {
        await hooks['agent/request'](context,async()=>({}))
        await hooks['agent/request'](context,async()=>({}))
      } catch(e) {if(mode!=='reject') throw e}
    }}
  const ctx={inject:()=>{},effect:f=>f(),on:(name,fn)=>{hooks[name]=fn},get:name=>name==='agents'?new Map([['test',agent]]):undefined,
    webServer:{register:value=>{handler=value.handler}}}
  apply(ctx)
  const call=async(path,body)=>{
    const req={url:'/chat-extras/api'+path,method:body?'POST':'GET',headers:{'content-type':'application/json'},
      async *[Symbol.asyncIterator](){yield Buffer.from(JSON.stringify(body))}}
    let result
    await handler(req,{writeHead(){},setHeader(){},end(data){result=JSON.parse(data)}})
    return result
  }
  return {agent,nodes,batches,call,edit:(extra={})=>call('/edit',{sessionId:'test',messageId:'id2',seq:5,revision:12,operationId:crypto.randomUUID(),texts:['edited'],...extra})}
}
test('atomic admission, retry, exact visible impact and version history',async()=>{
  const h=harness()
  const first=await h.call('/candidates?sessionId=test&messageId=id2')
  assert.deepEqual(first.candidates[0].impactCount,1)
  const result=await h.edit()
  assert.equal(result.ok,true)
  assert.equal(h.batches.length,1)
  assert.deepEqual(h.nodes.slice(0,2),[1,2])
  const current=(await h.call('/candidates?sessionId=test&messageId='+result.messageId)).candidates[0]
  assert.equal(current.historyCount,1)
  assert.equal(current.versions,undefined)
  const {version}=await h.call('/version?sessionId=test&messageId='+result.messageId+'&index=0&revision='+h.agent.session.seq)
  assert.equal(version.messageId,'id2')
  assert.equal(version.parts[0].text,'same text')
  assert.equal(h.batches[0][0][1].message.source.baseId,'id2')
  assert.equal('thread' in version,false)
  assert.equal(current.impactCount,0)
})
for(const mode of ['reject','cancel']) test(mode+' leaves the previous surface unchanged',async()=>{
  const h=harness(mode)
  const old=h.nodes.slice()
  assert.equal((await h.edit()).ok,false)
  assert.deepEqual(h.nodes,old)
})
test('stale, busy, untrusted version and unrecognized receipt do not cut',async()=>{
  const h=harness()
  for(const change of [{revision:10},{baseId:'id1'},{receipts:['unknown']},{removed:[0]}])
    assert.equal((await h.edit(change)).ok,false)
  h.agent.status='running'
  assert.equal((await h.edit()).error,'busy')
  assert.equal(h.batches.length,0)
})
test('durable position index survives restart and >400 entries, no quote/comment payload',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'ce-index-')),old=process.env.DSH_HOME
  process.env.DSH_HOME=dir
  t.after(()=>{if(old===undefined)delete process.env.DSH_HOME;else process.env.DSH_HOME=old;rmSync(dir,{recursive:true,force:true})})
  const {call}=harness()
  const value={from:8,to:11,index:0,key:'message',part:'response',sourceId:'source',occurrence:2}
  for(let i=0;i<430;i++) assert.equal((await call('/positions',{key:'dsh.note.'+i,value})).ok,true)
  assert.equal((await call('/positions',{key:'dsh.note.0',value:{...value,text:'body'}})).ok,false)
  const first={key:'dsh.sent-notes.main.id1',value:[{id:'1',route:'back',sourceId:'side',anchor:value}]}
  assert.equal((await call('/positions',first)).ok,true)
  const flag='dsh.review.main.id1.0'
  for(const state of [true,false]) {
    await call('/positions',{key:flag,value:state})
    const results=await harness().call('/positions',{keys:['dsh.note.0','dsh.note.429',first.key,flag]})
    assert.deepEqual(results.values,[value,value,first.value,state])
  }
})
const status=(h,id,msg='id2',rev=12)=>h.call('/edit-status?sessionId=test&messageId='+msg+'&operationId='+id+'&revision='+rev)
test('same operation cannot commit twice; lost success survives reconstructed Session',async()=>{
  const h=harness(),operationId=crypto.randomUUID()
  const [a,b]=await Promise.all([h.edit({operationId}),h.edit({operationId})])
  assert(a.ok||b.ok)
  const success=a.ok?a:b
  assert.deepEqual(await status(h,operationId),success)
  assert.deepEqual(await h.edit({operationId}),success)
  assert.equal((await h.edit({operationId,texts:['changed']})).error,'operation-conflict')
  assert.equal((await status(h,operationId,'id1')).error,'operation-conflict')
  assert.equal(h.batches.length,1)
  const log=JSON.parse(JSON.stringify(await h.agent.session.readEvents()))
  const cold=harness()
  cold.agent.session={...h.agent.session,seq:log.length,readEvents:async(a,b)=>log.slice(a,b)}
  assert.deepEqual(await status(cold,operationId),success)
  assert.deepEqual(await cold.edit({operationId}),success)
  assert.equal(cold.batches.length,0)
})
test('unseen is not a failure when busy or the session changed; reject and cancel are definitive',async()=>{
  const h=harness(),operationId=crypto.randomUUID()
  assert.equal((await status(h,operationId)).error,'not-seen')
  assert.equal((await status(h,operationId,'id2',11)).error,'unknown')
  h.agent.status='running'
  assert.equal((await status(h,operationId)).error,'unknown')
  for(const mode of ['reject','cancel']){
    const failed=harness(mode)
    const result=await failed.edit({operationId})
    assert.equal(result.ok,false)
    assert.equal((await status(failed,operationId)).error,result.error)
    assert.equal((await failed.edit({operationId})).error,result.error)
  }
})
test('lazy versions: tail reads, invalidation, non-contiguous turns and surface membership',async()=>{
  const h=harness(),session=h.agent.session
  const events=await session.readEvents(),ranges=[]
  Object.defineProperty(session,'seq',{get:()=>events.length})
  session.readEvents=async(a,b)=>{ranges.push([a,b]);return events.slice(a,b)}
  const query=()=>h.call('/candidates?sessionId=test&messageId=id2')
  const results=await Promise.all([query(),query(),query()])
  assert.equal(ranges.filter(([a])=>a===0).length,1)
  assert.equal(results[0].candidates[0].impactCount,1)
  ranges.length=0
  events.push({seq:12,type:'turn/start',data:{turn:50}},{...makePrompt('later','later'),seq:13})
  h.nodes.push(13)
  assert.equal((await query()).candidates[0].impactCount,2)
  assert.deepEqual(ranges,[[12,14],[5,6]])
  h.nodes.splice(h.nodes.indexOf(5),1)
  assert.deepEqual((await query()).candidates,[])
  events.length=5
  await query()
  assert.deepEqual(ranges.at(-1),[0,5])
})
test('ignore unrelated, stale or unavailable version requests',async()=>{
  const h=harness()
  const get=(messageId,revision,index)=>h.call('/version?sessionId=test&messageId='+messageId+'&revision='+revision+'&index='+index)
  assert.equal((await get('id2',12,0)).ok,false)
  const result=await h.edit()
  const rev=h.agent.session.seq
  for(const args of [['id1',rev,0],[result.messageId,rev-1,0],[result.messageId,rev,1],[result.messageId,rev,-1]]){
    assert.equal((await get(...args)).ok,false)
  }
})
test('rejected and cancelled edits leave no staged position files',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'ce-staging-')),old=process.env.DSH_HOME
  process.env.DSH_HOME=dir
  t.after(()=>{if(old===undefined)delete process.env.DSH_HOME;else process.env.DSH_HOME=old;rmSync(dir,{recursive:true,force:true})})
  const {readdirSync}=await import('node:fs')
  for(const mode of ['reject','cancel']){
    const h=harness(mode)
    assert.equal((await h.edit({positions:[{id:'1',route:'main',sourceId:'test'}]})).ok,false)
    assert.deepEqual(readdirSync(join(dir,'chat-extras/positions/sessions')),[])
  }
})
