import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { capabilities, targets } from '../scripts/build-legacy.mjs'
import { assetName, tag } from '../scripts/release.mjs'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const client = read('client.js')
const host = read('index.js')

// The DSH client is a single factory. Exercise its local helpers, without
// changing the shipped entry points or loading a live conversation.
function section(source, start, end) {
  const a = source.indexOf(start)
  const b = source.indexOf(end, a + start.length)
  assert.ok(a >= 0 && b > a, 'Missing helper section: ' + start)
  return source.slice(a, b)
}
const helpers = runInNewContext([
  section(client, 'const noteMeta =', '// v0.3.0'),
  section(client, 'function noteDraft(', '// Store only stable'),
  section(client, 'function* quoteRuns(', 'const sentRule ='),
  section(client, 'function editFields(', '// File selection stays'),
  section(client, 'const markSize=', '// Reserve only'),
  section(host, 'function supportedPart(', 'async function readPrompts'),
  '({editFields, editTexts, rebuildContent, parseNotes, markPosition, changeNotes, noteText, format})'
].join('\n'), {
  sentRecords: (_, records) => records,
  Set,
  rootFor: () => null,
  isSide: () => false,
  clamp: (x, min, max) => Math.max(min, Math.min(max, x))
})
const { editFields, editTexts, rebuildContent, parseNotes, markPosition, changeNotes, noteText, format } = helpers
const text = value => ({type:'text', text:value})

test('Client registers the package ID, host and bundle files are present', () => {
  const manifest = JSON.parse(read('package.json'))
  assert.equal(manifest.engines.dsh, targets.standard.dsh)
  assert.equal(manifest.peerDependencies['@deepseek-ai/dsh'],targets.standard.dsh)
  const flags = runInNewContext('('+client.match(/const capabilities = (\{[^\n]+\})/)[1]+')')
  assert.deepEqual({...flags},capabilities(targets.standard))
  assert.ok(!manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-primitives'))
  let id
  runInNewContext(client, {window:{__ModuleLoader__:{load:spec=>{id=spec.id}}}})
  assert.equal(id,manifest.name)
  assert.ok(read(manifest.dsh.bundle.patch).includes('name: '+id))
  for(const lang of ['zh','en']) assert.ok(JSON.parse(read('locale/'+lang+'.json')).meta.title)
  assert.ok(host.includes('export function apply(ctx)'))
  assert.match(host, /kind: 'prefix', path: API_PREFIX, auth: 'required'/)
})

test('README version and ZIP downloads match the package prerelease tag', () => {
  const { name, version } = JSON.parse(read('package.json'))
  assert.match(tag, /^demo(?:\.\d+)?$/)
  const homepage = read('README.md')
  assert.ok(homepage.includes(`<code>${version}</code>`))
  assert.ok(homepage.includes(`<code>${tag}</code>`))
  const links = homepage.match(/https:\/\/[^\s")]+\.zip/g) ?? []
  const prefix = `https://github.com/LeonChou-168/${name}/releases/download/${tag}/`
  assert.deepEqual(links.sort(),Object.keys(targets).map(id=>prefix+assetName(id,'zip')).sort())
})

test('The exported icon and all local documentation assets exist in the package', () => {
  const icon = JSON.parse(read('package.json')).exports['./icon']
  assert.match(read(icon), /<svg\b[^>]+viewBox="/)
  for (const file of ['README.md', 'docs/DETAIL.md']) {
    const base = new URL('../' + file, import.meta.url)
    for (const [, path] of read(file).matchAll(/(?:src|srcset|href)="([^"]+)"/g)) {
      const url = new URL(path, base)
      if (url.protocol === 'file:') assert.ok(statSync(url).isFile(), path)
    }
  }
})

test('192 combinations of Markdown, mixed line endings and comments round trip unchanged', () => {
  const note = format(noteText('选文','第一行\n第二行','main'))
  const samples = [note,'> 普通引用\n> 下一行','正文','  a  ','\n'+note,'\r\n> 引用',
    '> 来自侧聊 · 所选文本：标题','~~~js\n> 所选文本：示例\n~~~']
  for(const a of samples) for(const b of samples) for(const sep of ['\n','\n\n','\r\n\r\n']) {
    const raw = a + sep + b
    assert.equal(editTexts(editFields({parts:[text(raw)]}))[0], raw)
  }
  assert.equal(parseNotes(samples.at(-1)).length,0)
})

test('Cross-chat annotations preserve direction and multiline comments when edited', () => {
  for(const route of ['forward','back']) {
    const fields = editFields({parts:[text(format(noteText('原文','原评论',route)))]})
    fields[0].value = '新评论\n换行'
    const [{record}] = parseNotes(editTexts(fields)[0])
    assert.equal(record.route,route)
    assert.equal(record.comment,fields[0].value)
    assert.equal(record.text,'原文')
  }
})

test('Remove all affects the selected group only and keeps reference offsets valid', () => {
  const quotes=[]
  let body='正文 '
  for(const [id,route] of [['a','main'],['b','back'],['c','main']]) {
    const raw=noteText('你好',id,route), encoded=format(raw)
    quotes.push({text:raw,offset:body.length,length:encoded.length,
      summary:{detail:'注释 · '+id+' · '+route+' · source',body:'你好',label:id}})
    body+=encoded+' '
  }
  const input={draftSnapshot:{text:body+'@file',quotes,references:[{offset:body.length,length:5}]},
    state:{getSnapshot:()=>({phase:'plain'})}, setDraft(next){this.draftSnapshot=next}}
  assert.ok(changeNotes(input,new Set(['a','c']),undefined,'session'))
  const draft=input.draftSnapshot
  assert.equal(draft.quotes.length,1)
  assert.equal(draft.quotes[0].summary.label,'b')
  assert.equal(draft.text.slice(draft.references[0].offset),'@file')
  assert.equal(draft.text,'正文 '+format(quotes[1].text)+' @file')
})

test('Only real attachments can be retained or removed', () => {
  const image={type:'image',attachment:{attachmentId:'i'}}, file={type:'file',attachment:{attachmentId:'f'}}
  const original=[image,text('说明'),file]
  const rebuilt=rebuildContent(original,{texts:['新说明'],removed:[0],parts:[image]})
  assert.equal(rebuilt.length,2)
  assert.equal(rebuilt[0].text,'新说明')
  assert.equal(rebuilt[1],file)
  for(const removed of [[-1],[1],[3]]) assert.equal(rebuildContent(original,{texts:['a'],removed}),null)
  assert.equal(rebuildContent([file],{texts:[''],removed:[0]}),null)
})

test('Overlapping markers stay above the text at narrow and wide sizes', () => {
  for(const right of [250,800]) {
    const used=[],area={left:0,right,top:0,bottom:700},r={right:right/2,top:310}
    for(let i=0;i<4;i++) {
      const m=markPosition(r,area,27,used,[])
      assert.ok(m.bottom<=r.top-2)
      assert.ok(used.every(other=>other.left>=m.right+2||other.right<=m.left-2))
      used.push(m)
    }
    assert.ok(Math.abs(used[0].left+13.5-r.right)<1)
    assert.equal(markPosition({...r,top:4},area,27,[],[]),null)
  }
})

test('Market screenshots and transparent tile have valid PNG dimensions', () => {
  const png = file => {
    const bytes = readFileSync(new URL('../' + file, import.meta.url))
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file)
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), color: bytes[25] }
  }
  assert.deepEqual(png('assets/icon-180.png'), { width: 180, height: 180, color: 6 })
  const shots = JSON.parse(read('screenshots.json'))
  assert.ok(Array.isArray(shots) && shots.length >= 1 && shots.length <= 8)
  assert.equal(new Set(shots).size, shots.length)
  for (const file of shots) {
    assert.match(file, /^assets\/[\w-]+\.png$/)
    const { width, height } = png(file)
    assert.equal(width * 63, height * 110, file)
  }
})
