import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync,rmSync,readdirSync,readFileSync,writeFileSync } from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createHash,randomUUID} from 'node:crypto'
import * as fs from 'node:fs'
import * as asyncFS from 'node:fs/promises'
import {dirname} from 'node:path'

const js=readFileSync(new URL('../src/host/positions.jsfrag',import.meta.url),'utf8').replace(/^import .*$/m,'')
function setup(t){
  const dir=mkdtempSync(join(tmpdir(),'ce-gc-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const names={readFileSync,writeFileSync,rmSync,mkdirSync:fs.mkdirSync,existsSync:fs.existsSync,renameSync:fs.renameSync,readFile:asyncFS.readFile,readdir:asyncFS.readdir,createHash,randomUUID,dirname,join,storeDir:()=>join(dir,'rewind')}
  const lib=Function(...Object.keys(names),js+'\nreturn {putPosition,readPositions,dropPosition,sweepPositions,ownerFile,orphanDelay}')(...Object.values(names))
  const persisted=new Set(),live=new Map()
  const storage={list:async()=>Array.from(persisted,id=>({header:{id}})),stat:async id=>persisted.has(id)?{}:undefined}
  const services={sessions:live,sessionPersistence:storage}
  return {...lib,persisted,live,storage,services,get:(owner,key)=>lib.readPositions([key],[owner])[0],
    collect:now=>lib.sweepPositions({get:name=>services[name]},now)}
}
const key='dsh.note.1234',anchor={key:'message',part:'response',sourceId:'side',index:0,from:3,to:7}
test('group by owner, retain archived and independently held cross-chat copies, two-pass delayed deletion',async t=>{
 const s=setup(t),day=s.orphanDelay/7
 s.persisted.add('main');s.persisted.add('side')
 s.putPosition('side',key,anchor)
 const sent='dsh.sent-notes.main.id1',copy=[{id:'1234',route:'back',sourceId:'side',anchor}]
 s.putPosition('main',sent,copy)
 s.putPosition('main','dsh.review.main.id1.0',true)
 assert.equal(readdirSync(dirname(s.ownerFile('side'))).length,2)
 await s.collect(day)
 s.persisted.delete('side');s.live.set('side',{})
 await s.collect(day*2)
 s.live.delete('side')
 await s.collect(day*10)
 assert.deepEqual(s.get('side',key),anchor)
 await s.collect(day*16)
 assert.deepEqual(s.get('side',key),anchor)
 await s.collect(day*18)
 assert.equal(s.get('side',key),null)
 assert.deepEqual(s.get('main',sent),copy)
 assert.equal(s.get('main','dsh.review.main.id1.0'),true)
})
test('keep unknown, corrupt and legacy indexes; persistence outage or delayed reappearance prevents deletion',async t=>{
 const s=setup(t),d=s.orphanDelay
 s.putPosition('orphan',key,anchor)
 s.putPosition('never-seen',key,anchor)
 s.putPosition(null,'dsh.note.legacy',anchor)
 writeFileSync(s.ownerFile('corrupt'),'{')
 s.persisted.add('orphan')
 await s.collect(d)
 s.persisted.clear()
 await s.collect(d*2)
 s.storage.stat=async()=>{throw Error('unavailable')}
 await s.collect(d*4)
 assert.deepEqual(s.get('orphan',key),anchor)
 s.services.sessionPersistence=null
 await s.collect(d*5)
 s.services.sessionPersistence=s.storage
 s.storage.stat=async()=>({})
 await s.collect(d*6)
 assert.deepEqual(s.get('orphan',key),anchor)
 assert.deepEqual(s.get('never-seen',key),anchor)
 assert.deepEqual(s.get(null,'dsh.note.legacy'),anchor)
 assert.equal(readFileSync(s.ownerFile('corrupt'),'utf8'),'{')
})
test('retire only unchanged unused draft keys and never discard sent dependencies',t=>{
 const s=setup(t),owner='side',sent='dsh.sent-notes.side.id'
 s.putPosition(owner,key,anchor)
 assert.equal(s.dropPosition(owner,key,{...anchor,to:9}),false)
 s.putPosition(owner,sent,[{id:'1234',route:'side'}])
 assert.equal(s.dropPosition(owner,key,anchor),false)
 s.putPosition(owner,sent,[{id:'1234',route:'side',anchor}])
 assert.equal(s.dropPosition(owner,key,anchor),true)
 assert.equal(s.get(owner,key),null)
 assert.deepEqual(s.get(owner,sent)[0].anchor,anchor)
})
