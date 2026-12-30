import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'


const root = dirname(dirname(fileURLToPath(import.meta.url)))
const manifest = JSON.parse(await readFile(join(root,'package.json'),'utf8'))
const {name,version} = manifest
export const targets = JSON.parse(await readFile(join(root,'compatibility.json'),'utf8'))
assert.deepEqual(Object.keys(targets), ['standard'])
assert.match(version,/^\d+\.\d+\.\d+$/)
export const tag = 'v'+version
assert.equal(name,'dsh-chat-extras')
assert.equal(manifest.engines.dsh,targets.standard.dsh)

export function assetName(id, format) {
  assert.ok(Object.hasOwn(targets,id))
  return [name,tag].join('-') + '.' + format
}

function run(cwd, command, args) {
  return execFileSync(command,args,{cwd,encoding:'utf8',env:{...process.env,TZ:'UTC',COPYFILE_DISABLE:'1'}})
}

async function pack(id, working, output) {
  const target = targets[id]
  const project = root
  const temp = await mkdtemp(join(working,'pack-'))
  const [info] = JSON.parse(run(project,'npm',['pack','--ignore-scripts','--json','--pack-destination',temp]))
  const tgz = assetName(id,'tgz')
  const zip = assetName(id,'zip')
  await rename(join(temp,info.filename),join(output,tgz))
  run(temp,'tar',['-xzf',join(output,tgz)])
  const folder = join(temp,name)
  await rename(join(temp,'package'),folder)
  const pkg = JSON.parse(await readFile(join(folder,'package.json'),'utf8'))
  assert.equal(pkg.name,name)
  assert.equal(pkg.version,version)
  assert.equal(pkg.engines.dsh,target.dsh)
  assert.equal(pkg.peerDependencies['@deepseek-ai/dsh'],target.dsh)
  assert.equal(pkg.private,true)
  const files = info.files.map(file=>file.path).sort()
  for (const item of ['index.js','client.js','package.json','cordis.patch.yml','icon.svg','locale/en.json','locale/zh.json','docs/LUCIDE-LICENSE.txt','build.mjs','src/parts.json','sidechat.js','src/host/operations.jsfrag']) {
    assert.ok(files.includes(item), 'Missing '+item)
  }
  assert.equal(files.includes('sidechat.js'),target.editing)
  for (const file of files) {
    assert.match(file,/^[\w./-]+$/)
    assert.ok(!file.split('/').some(part=>part.startsWith('.') || part==='node_modules'))
    assert.deepEqual(await readFile(join(folder,file)),await readFile(join(project,file)),file)
    if (file.endsWith('.js')) run(folder,process.execPath,['--check',file])
  }
  run(folder,process.execPath,['build.mjs','--check'])
  run(temp,'zip',['-q','-X',join(output,zip),...files.map(file=>name+'/'+file)])
  const unpacked = join(temp,'unpacked')
  run(temp,'unzip',['-q',join(output,zip),'-d',unpacked])
  for (const file of files) {
    assert.deepEqual(await readFile(join(unpacked,name,file)),await readFile(join(folder,file)),file)
  }
  return {id,...target,zip,tgz}
}

function releaseNotes([item]) {
  const base = manifest.homepage.split('#')[0]+'/releases/download/'+tag+'/'
  return [
    '首个正式版。下载 [ZIP 安装包]('+base+item.zip+')，解压后在 DSH 插件管理中选择包含 package.json 的目录进行本地安装。也提供 [TGZ]('+base+item.tgz+') 和 SHA256SUMS。','',
    '### 对话增强 '+tag,
    '- 原位编辑：点时钟切换历史提问，正文、注释与附件的修改分别保留。重发仍在原会话中进行。',
    '- 注释审阅：定位原文、重新划选、撤销删除，或把未解决项带入下一轮草稿。',
    '- 独立侧聊：同一主聊复用一个侧聊，选文可双向传递。首次启用会通过 DSH 补装缺少的官方侧栏对话。',
    '- 可靠性：提交回执丢失时先核对，不自动重发；历史按需读取，注释索引按会话管理。','',
    '**重发会替换当前提问及后续对话，不会回退文件或工具操作。** 旧提问可从时钟查看，历史事件保留。','',
    '宿主要求：DSH '+item.dsh+'，在 '+item.tested+' Web 隔离环境下使用模拟回答验证。本版只提供标准包，不发布 npm。',
  ].join('\n')+'\n'
}

async function buildRelease() {
  run(root,process.execPath,['build.mjs','--check'])
  const destination = join(root,'dist')
  await mkdir(destination,{recursive:true})
  const working = await mkdtemp(join(destination,'.build-'))
  const output = join(working,'assets')
  try {
    await mkdir(output)
    const packages = []
    for (const id of Object.keys(targets)) packages.push(await pack(id,working,output))
    await writeFile(join(output,'compatibility.json'),JSON.stringify({name,version,tag,packages},null,2)+'\n')
    const sums = []
    for (const file of (await readdir(output)).sort()) {
      const sha = createHash('sha256').update(await readFile(join(output,file))).digest('hex')
      sums.push(sha+'  '+file)
    }
    await writeFile(join(output,'SHA256SUMS'),sums.join('\n')+'\n')
    await writeFile(join(working,'release.md'),releaseNotes(packages))
    const release = join(destination,tag)
    await rm(release,{recursive:true,force:true})
    await rename(working,release)
    console.log('Verified '+packages.length+' ZIP/TGZ pairs in '+release)
  } finally {
    await rm(working,{recursive:true,force:true})
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2]) assert.equal(process.argv[2],tag,'Git tag must match package.json')
  await buildRelease()
}
