import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

import { assetName, tag, targets } from '../scripts/release.mjs'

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
  read('src/client/fields.jsfrag'),
  '({editFields, editTexts, parseNotes, changeNotes, noteText, format})'
].join('\n'), {
  sentRecords: (_, records) => records,
  Set,
  rootFor: () => null,
  isSide: () => false,
  clamp: (x, min, max) => Math.max(min, Math.min(max, x))
})
const { editFields, editTexts, parseNotes, changeNotes, noteText, format } = helpers
const text = value => ({type:'text', text:value})

test('Client registers the package ID, host and bundle files are present', () => {
  const manifest = JSON.parse(read('package.json'))
  assert.equal(manifest.engines.dsh, targets.standard.dsh)
  assert.equal(manifest.peerDependencies['@deepseek-ai/dsh'],targets.standard.dsh)
  assert.ok(!manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-primitives'))
  let id
  runInNewContext(client, {window:{__ModuleLoader__:{load:spec=>{id=spec.id}}}})
  assert.equal(id,manifest.name)
  assert.ok(read(manifest.dsh.bundle.patch).includes('name: '+id))
  for(const lang of ['zh','en']) assert.ok(JSON.parse(read('locale/'+lang+'.json')).meta.title)
  assert.ok(host.includes('export function apply(ctx)'))
  assert.match(host, /kind: 'prefix', path: API_PREFIX, auth: 'required'/)
})

test('README version and ZIP downloads match the stable release tag', () => {
  const { name, version } = JSON.parse(read('package.json'))
  assert.equal(tag, 'v'+version)
  assert.deepEqual(Object.keys(targets),['standard'])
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
