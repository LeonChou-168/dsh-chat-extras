import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
export const targets = JSON.parse(await readFile(join(root,'compatibility.json'),'utf8'))
const summaries = {
  structured: {
    zh: '使用原生右侧栏进行独立侧聊，双向划选注释，按来源管理草稿。历史注释只读。',
    en: 'Independent side chat and grouped draft annotations. Sent annotations are read-only.'
  },
  markdown: {
    zh: '使用原生右侧栏进行独立侧聊，划选并将评论作为 Markdown 引用插入草稿。',
    en: 'Independent side chat with selected text and comments inserted as Markdown quotes.'
  }
}

export function capabilities(target) {
  const legacy = target.adapter === 'classic'
  const localPane = target.sidechat === 'embedded'
  const plainDraft = target.annotations === 'markdown'
  if (!['classic','modern'].includes(target.adapter) ||
      !['embedded','official'].includes(target.sidechat) ||
      !Object.hasOwn(summaries,target.annotations) ||
      target.editing !== !localPane || (plainDraft && !localPane) || (localPane && !legacy)) {
    throw new Error('Unsupported DSH capabilities for ' + target.dsh)
  }
  return { legacy, localPane, plainDraft, editing:target.editing }
}

export async function buildLegacy(version, destination) {
  if (version === 'standard' || !Object.hasOwn(targets, version) || targets[version].dsh !== version ||
      !/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)) throw new Error('Unsupported DSH target: ' + version)
  const target = targets[version]
  const flags = capabilities(target)
  const source = await readFile(join(root, 'client.js'), 'utf8')
  const marker = /^    const capabilities = \{[^\n]+\}$/gm
  if (source.match(marker)?.length !== 1) throw new Error('Expected one client target declaration')
  const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
  if (manifest.name !== 'dsh-chat-extras') throw new Error('Unexpected plugin name')
  manifest.private = true
  manifest.engines.dsh = version
  manifest.peerDependencies['@deepseek-ai/dsh'] = version
  const summary = summaries[target.annotations]
  if (!target.editing) manifest.description = summary.zh
  delete manifest.scripts
  manifest.files = ['client.js', 'index.js', 'locale/*.json', 'icon.svg', 'cordis.patch.yml', 'docs/LUCIDE-LICENSE.txt']
  if (target.editing) manifest.files.push('sidechat.js')
  else manifest.dsh.client.inject.push('@deepseek-ai/dsh-client-resources')

  const folder = join(destination, version, manifest.name)
  await mkdir(join(folder,'locale'), {recursive:true})
  await mkdir(join(folder,'docs'), {recursive:true})
  for (const file of ['icon.svg','cordis.patch.yml','docs/LUCIDE-LICENSE.txt']) {
    await copyFile(join(root,file),join(folder,file))
  }
  if (target.editing) {
    for (const file of ['index.js','sidechat.js']) await copyFile(join(root,file),join(folder,file))
  } else {
    await writeFile(join(folder,'index.js'), "export const name = 'chat-extras'\nexport function apply() {}\n")
  }
  for (const language of ['zh','en']) {
    const path = 'locale/' + language + '.json'
    const locale = JSON.parse(await readFile(join(root,path),'utf8'))
    if (!target.editing) locale.meta.description = summary[language]
    await writeFile(join(folder,path), JSON.stringify(locale,null,2)+'\n')
  }
  await writeFile(join(folder,'client.js'),source.replace(marker,'    const capabilities = '+JSON.stringify(flags)))
  await writeFile(join(folder,'package.json'),JSON.stringify(manifest,null,2)+'\n')
  const notes = [
    '# 对话增强 · DSH ' + version + ' 实验版',
    manifest.description,
    '仅供指定版本的隔离 Web 配置试用。选择此目录进行本地安装。同一配置只加载一份对话增强。',
    target.editing
      ? '重发会在原会话中替换当前轮和后续对话。文件操作不会回退。建议使用测试会话。'
      : '此包仅提供客户端功能，未注册 HTTP 接口。编辑重发、撤回、暂停和恢复命令不可用。',
    flags.plainDraft ? '引用以纯文本展示。含引用芯片的草稿请先处理已有引用。' : '',
    '卸载时先从 DSH 移除对话增强，再删除此目录。'
  ]
  await writeFile(join(folder,'README.md'),notes.filter(Boolean).join('\n\n')+'\n')
  return folder
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const version of Object.keys(targets)) {
    if (version !== 'standard') console.log(await buildLegacy(version, join(root,'dist')))
  }
}
