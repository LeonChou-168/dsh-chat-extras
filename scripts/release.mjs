import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildLegacy, targets } from './build-legacy.mjs'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const manifest = JSON.parse(await readFile(join(root,'package.json'),'utf8'))
const {name,version} = manifest
export const tag = version.match(/^\d+\.\d+\.\d+-(demo\.\d+)$/)?.[1]
assert.ok(tag, 'Expected a demo prerelease version')
assert.equal(name,'dsh-chat-extras')
assert.equal(manifest.engines.dsh,targets.standard.dsh)

export function assetName(id, format) {
  assert.ok(Object.hasOwn(targets,id))
  const suffix = id === 'standard' ? id : 'dsh-' + id
  return [name,tag,suffix].join('-') + '.' + format
}

function run(cwd, command, args) {
  return execFileSync(command,args,{cwd,encoding:'utf8',env:{...process.env,TZ:'UTC',COPYFILE_DISABLE:'1'}})
}

async function pack(id, working, output) {
  const target = targets[id]
  const project = id === 'standard' ? root : await buildLegacy(id,working)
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
  for (const item of ['index.js','client.js','package.json','cordis.patch.yml','icon.svg','locale/en.json','locale/zh.json','docs/LUCIDE-LICENSE.txt']) {
    assert.ok(files.includes(item), 'Missing '+item)
  }
  assert.equal(files.includes('sidechat.js'),target.editing)
  for (const file of files) {
    assert.match(file,/^[\w./-]+$/)
    assert.ok(!file.split('/').some(part=>part.startsWith('.') || part==='node_modules'))
    assert.deepEqual(await readFile(join(folder,file)),await readFile(join(project,file)),file)
    if (file.endsWith('.js')) run(folder,process.execPath,['--check',file])
  }
  run(temp,'zip',['-q','-X',join(output,zip),...files.map(file=>name+'/'+file)])
  const unpacked = join(temp,'unpacked')
  run(temp,'unzip',['-q',join(output,zip),'-d',unpacked])
  for (const file of files) {
    assert.deepEqual(await readFile(join(unpacked,name,file)),await readFile(join(folder,file)),file)
  }
  return {id,...target,zip,tgz}
}

function releaseNotes(packages) {
  const base = manifest.homepage.split('#')[0]+'/releases/download/'+tag+'/'
  const lines = [
    '按 DSH 完整版本选择一行。普通用户下载 ZIP，解压后在插件管理中选择包含 `package.json` 的目录。同一配置只安装一份「对话增强」。',
    '',
    '| DSH 版本 | 安装包 | 侧聊 | 注释 | 原位编辑 |',
    '| --- | --- | --- | --- | --- |',
  ]
  for (const item of packages) {
    const sidebar = item.sidechat === 'official' ? '官方' : '内置适配'
    const annotations = item.annotations === 'structured' ? '分组与定位' : 'Markdown'
    lines.push('| `'+item.dsh+'` | [ZIP]('+base+item.zip+') · [TGZ]('+base+item.tgz+') | '+sidebar+' | '+annotations+' | '+(item.editing?'支持':'关闭')+' |')
  }
  lines.push('',
    '本次预览版将标准包和三个旧版实验包统一发行。隔离 Web 配置下使用模拟会话验证的版本为 '+packages.map(item=>'`'+item.tested+'`').join('、')+'。',
    '',
    '- 官方侧聊缺失时，支持它的两个包会在首次启用时通过 DSH 联网补装。其余两包复用原生右侧栏，只提供客户端功能。',
    '- 原位重发会在当前会话替换本轮及后续对话，已执行的文件操作会保留。',
    '- `compatibility.json` 列出宿主范围和功能，`SHA256SUMS` 用于校验下载文件。')
  return lines.join('\n')+'\n'
}

async function buildRelease() {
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
