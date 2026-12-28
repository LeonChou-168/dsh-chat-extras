import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { runInNewContext } from 'node:vm'
import { buildLegacy, capabilities, targets as matrix } from '../scripts/build-legacy.mjs'

const targets = ['0.2.3-alpha.3', '0.2.2-rc.5', '0.2.0-rc.1']
for (const version of targets) {
  test('Legacy bundle for ' + version + ' declares an exact host and only its supported services', async t => {
    const dir = await mkdtemp(join(tmpdir(),'chat-extras-legacy-'))
    t.after(() => rm(dir,{recursive:true,force:true}))
    const folder = await buildLegacy(version,dir)
    const read = name => readFile(join(folder,name),'utf8')
    const manifest = JSON.parse(await read('package.json'))
    assert.equal(manifest.engines.dsh,version)
    assert.equal(manifest.peerDependencies['@deepseek-ai/dsh'],version)
    assert.equal(manifest.peerDependenciesMeta['@deepseek-ai/dsh'].optional,true)
    let entry
    const client = await read('client.js')
    runInNewContext(client,{window:{__ModuleLoader__:{load:spec=>{entry=spec}}}})
    assert.equal(entry.id,manifest.name)
    assert.ok(client.includes('const capabilities = '+JSON.stringify(capabilities(matrix[version]))))
    assert.equal(manifest.version, JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version)
    assert.equal(manifest.private,true)
    const controller = entry.factory(() => ({}))
    const local = version !== '0.2.3-alpha.3'
    assert.equal(controller.inject.includes('resources'),local)
    assert.equal(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-resources'),local)
    assert.equal((await readdir(folder)).includes('sidechat.js'),!local)
    const host = await read('index.js')
    if (local) assert.doesNotMatch(host,/webServer|installBundle|setupSidechat|node:fs/)
    else assert.match(host,/auth: 'required'/)
  })
}

test('Undeclared host versions cannot silently acquire a legacy package', async () => {
  await assert.rejects(buildLegacy('0.2.3-alpha.4',tmpdir()),/Unsupported DSH target/)
  await assert.rejects(buildLegacy('standard',tmpdir()),/Unsupported DSH target/)
  assert.throws(()=>capabilities({...matrix['0.2.2-rc.5'],editing:true}),/Unsupported DSH capabilities/)
})

test('Old and new session readers apply the same visibility and inherited-history checks', async () => {
  const host = await readFile(new URL('../index.js',import.meta.url),'utf8')
  const readPrompts = runInNewContext([
    host.slice(host.indexOf('function textOf('),host.indexOf('function send(')),
    host.slice(host.indexOf('function supportedPart('),host.indexOf('export function apply(')),
    'readPrompts'
  ].join('\n'))
  const prompt = seq => ({
    type:'user/message',seq,surfaceOp:'append',
    data:{id:'message-'+seq,source:{kind:'user'},content:[{type:'text',text:'hello'}]}
  })
  const events = [
    {type:'turn/start',data:{turn:1}},prompt(1),prompt(2),
    {type:'turn/start',data:{turn:2}},prompt(4),prompt(5)
  ]
  const session = {seq:6,surface:{nodes:[1,4,5]},isOwnSeq:seq=>seq>=4}
  const read = (from,to) => {
    assert.deepEqual([from,to],[0,6])
    return events
  }
  const legacy = await readPrompts({...session,snapshotEvents:read})
  const modern = await readPrompts({...session,readEvents:read,snapshotEvents:assert.fail})
  assert.deepEqual(legacy,modern)
  assert.deepEqual(Array.from(legacy.candidates,item=>[item.seq,item.editable]),[[5,false],[4,true],[1,false]])
})
