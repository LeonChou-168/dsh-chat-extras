import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const src=name=>readFileSync(new URL('../src/'+name+'.jsfrag',import.meta.url),'utf8')
const {editFields,editTexts,rebuildContent,parseNotes,markPosition}=Function('sentRecords',[
  src('client/drafts').split('        const format =')[1].split('// v0.3.0')[0].replace(/^/,'const format ='),
  src('client/sent').split('const sentRule')[0],
  src('client/fields'),src('host/prompts'),
  'const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));const markSize=27,markGap=3;',
  src('client/markers').split('const touches=')[1].split('// Reserve only')[0].replace(/^/,'const touches='),
  'return {editFields,editTexts,rebuildContent,parseNotes,markPosition}'
].join('\n'))((_,v)=>v)
const partsOf=text=>[{type:'text',text}]
const note='> 所选文本：选文\n> 用户评论：评论\n> 续行'
test('192 mixed Markdown round trips, CRLF and fences',()=>{
  const bits=[note,'> 普通引用\n> 下一行','正文','  a  ','\n'+note,'\r\n> 引用','> 来自侧聊 · 所选文本：标题','~~~js\n> 所选文本：示例\n~~~']
  for(const a of bits)for(const b of bits)for(const sep of ['\n','\n\n','\r\n\r\n']) {
    const text=a+sep+b
    assert.deepEqual(editTexts(editFields({parts:partsOf(text)})),[text])
  }
  assert.equal(parseNotes(bits.at(-1)).length,0)
})
test('reselect keeps the comment and regenerates the quote',()=>{
  const f=editFields({parts:partsOf(note)})
  f[0].record.text='新范围';f[0].reselected=true
  assert.equal(editTexts(f)[0],note.replace('：选文','：新范围'))
})
test('attachments remain server-owned and individually removable',()=>{
  const image={type:'image',attachment:{attachmentId:'i'}},file={type:'file',attachment:{attachmentId:'f'}}
  const parts=[image,...partsOf(note),file,...partsOf('说明')]
  assert.deepEqual(rebuildContent(parts,{texts:editTexts(editFields({parts}))}),parts)
  assert.deepEqual(rebuildContent([file,image],{texts:['改'],removed:[0]}),[image,...partsOf('改')])
  assert.equal(rebuildContent(parts,{texts:['a','b'],removed:[1]}),null)
  for(const removed of [[0],[-1],[4]]) assert.equal(rebuildContent([file],{texts:[''],removed}),null)
  assert.equal(rebuildContent([file],{texts:['hi'],parts:[image]})[0].type,'file')
})
test('collision avoidance never moves a number below the selection',()=>{
  for(const width of [250,800]) {
    const used=[],area={left:0,right:width,top:0,bottom:700},r={right:width/2,top:310}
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
