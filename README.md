<p align="center">
  <img src="icon.svg" width="76" height="76" alt="蓝紫双气泡">
</p>
<h1 align="center">DSH Chat Extras</h1>
<p align="center">在 DeepSeek Harness 里，选中原文加注释，去独立侧聊追问，把结论带回主聊。</p>
<p align="center">
  <a href="https://github.com/LeonChou-168/dsh-chat-extras/archive/refs/tags/demo.1.zip">下载 demo.1</a>　·　<a href="#安装">安装</a>　·　<a href="docs/DETAIL.md">使用指南</a>　·　<a href="https://github.com/LeonChou-168/dsh-chat-extras/issues">反馈问题</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cover-dark.png">
  <img src="assets/cover-light.png" alt="在主聊选中「全局快捷键」，在侧聊讨论其他记录方式，再把「划词浮层」带回主聊。">
</picture>

## 从一句话开始

**给原文加注释。** 选中「收件箱」，点「添加到对话」，写下「先不做自动分类」。按 Enter 存入草稿，等其他意见写好再一起发。

**去侧聊追问。** 选中「全局快捷键」，点「在侧边聊天中提问」，追问「除了快捷键，阅读网页时还能怎么记？」每个主会话复用一个独立侧聊，只带入选文和评论，不复制主聊历史。

**把结论带回来。** 选中侧聊回答里的「划词浮层」，点「加回主对话」。主聊草稿会按来源分组，点「侧聊注释」即可回看原句。

蓝色序号来自主聊，紫色来自侧聊。实心表示留在本栏，浅色填充加描边表示跨栏。悬停看评论，点击才高亮原文。

## 在原处修改提问

点已发提问旁的铅笔，直接修改文字、引用、注释和附件。按 Esc 取消，或用 ⌘ / Ctrl + Enter 在原会话重发。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/editor-dark.png">
  <img src="assets/editor-light.png" width="546" alt="在原来的提问中补上「先只考虑桌面端」，右下角可取消或发送。">
</picture>

> **重发会替换这条提问及后续对话。** 不会新建分支，也不会撤销已执行的文件操作。原始日志保留，但插件不提供编辑历史恢复。

## 安装

演示环境：DeepSeek Harness CLI `0.3.0-rc.4` 的 Web 配置，官方侧聊插件 `0.2.3-alpha.3`，本地模拟会话。其他宿主版本尚未验证。

1. 启用 DSH 官方侧聊插件，[下载并解压 demo.1](https://github.com/LeonChou-168/dsh-chat-extras/archive/refs/tags/demo.1.zip)。
2. 在 DSH 插件管理中选择本地安装，指定包含 `package.json` 和 `cordis.patch.yml` 的目录。
3. 启用插件，完全退出并重开 DSH。无需构建。已安装同名版本时，请先备份并切换来源，不要同时加载两份。

<details>
<summary>使用命令行安装到 Web 配置</summary>

在目标 Web 配置中启用官方侧聊插件后，可用 Git 克隆指定版本并从本地目录安装。与上面的图形界面安装方式二选一。

```sh
git clone --depth 1 --branch demo.1 https://github.com/LeonChou-168/dsh-chat-extras.git
dsh plugin --profile web add ./dsh-chat-extras
```

本地安装会链接到该目录，请保留它。重启对应的 DSH 服务后生效。卸载时运行 `dsh plugin --profile web remove dsh-chat-extras`，再重启服务。

</details>

<details>
<summary>注释、定位和本地文件</summary>

选文和评论会随消息作为 Markdown 引用发送。定位坐标保存在本机，最近 400 个位置和 400 条消息映射滚动更新。旧缓存缺失或原文尚未加载时，重复文本的定位可能不准确。

单独的 <code>/rewind</code> 命令可能恢复文件。为支持撤回，插件可能把文件修改前的内容保存在 DSH 数据目录的 <code>chat-extras/rewind</code> 下。请勿分享该目录。

</details>

<details>
<summary>开发与验证</summary>

客户端入口是 <code>client.js</code>，宿主端入口是 <code>index.js</code>。使用 Node.js 22 或更高版本，在仓库根目录运行 <code>npm test</code>。测试无需安装依赖、启动 DSH 或调用模型。

Git 标签为 <code>demo.1</code>，包版本为 <code>0.3.17-demo.1</code>。界面中的部分操作图标来自 Lucide，见<a href="docs/LUCIDE-LICENSE.txt">许可说明</a>。

</details>
