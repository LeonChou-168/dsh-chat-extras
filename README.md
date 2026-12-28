<p align="center">
  <img src="icon.svg" width="76" height="76" alt="蓝紫双气泡">
</p>
<h1 align="center">DSH Chat Extras</h1>
<p align="center">在 DeepSeek Harness 里，选中原文加注释，去独立侧聊追问，把结论带回主聊。</p>
<p align="center">
  <a href="#安装">安装 demo.4</a>　·　<a href="docs/DETAIL.md">使用指南</a>　·　<a href="https://github.com/LeonChou-168/dsh-chat-extras/issues">反馈问题</a>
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

按 DSH 完整版本号选择一个安装包。下表中的验证均使用隔离 Web 配置和模拟会话。

| DSH 版本 | 下载 ZIP | 功能 |
| --- | --- | --- |
| `>=0.3.0-rc.4`，实测 `0.3.0-rc.4` | [标准版](https://github.com/LeonChou-168/dsh-chat-extras/releases/download/demo.4/dsh-chat-extras-demo.4-standard.zip) | 原位编辑、独立侧聊与双向注释 |
| `0.2.3-alpha.3` | [兼容版](https://github.com/LeonChou-168/dsh-chat-extras/releases/download/demo.4/dsh-chat-extras-demo.4-dsh-0.2.3-alpha.3.zip) | 原位编辑、独立侧聊与双向注释 |
| `0.2.2-rc.5` | [兼容版](https://github.com/LeonChou-168/dsh-chat-extras/releases/download/demo.4/dsh-chat-extras-demo.4-dsh-0.2.2-rc.5.zip) | 独立侧聊、注释分组与定位，已发消息只读 |
| `0.2.0-rc.1` | [兼容版](https://github.com/LeonChou-168/dsh-chat-extras/releases/download/demo.4/dsh-chat-extras-demo.4-dsh-0.2.0-rc.1.zip) | 独立侧聊、Markdown 选文与评论，已发消息只读 |

标准版和 `0.2.3-alpha.3` 版首次启用时会通过 DSH 插件管理器联网补装缺少的官方「侧栏对话」。两个插件可以分别更新和卸载。其余两版直接使用宿主右侧栏，详见[旧版实验包](docs/DETAIL.md#旧版实验包)。

解压安装包，在 DSH 插件管理中选择「本地安装」，选中包含 `package.json` 和 `cordis.patch.yml` 的目录并启用。若 DSH 提示重启，请完全退出后重开。已安装同名版本时，请先备份并切换来源。

已安装的侧聊沿用原版本和开关。若你曾停用或移除它，可在插件管理中手动恢复。详见[侧聊安装与更新](docs/DETAIL.md#侧聊安装与更新)。

<details>
<summary>使用命令行安装到 Web 配置</summary>

在解压后的 `dsh-chat-extras` 目录的上一级运行以下命令。与图形界面安装方式二选一。

```sh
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

包版本为 <code>0.3.17-demo.4</code>，标签为 <code>demo.4</code>。运行 <code>npm run build:release</code> 生成 ZIP、TGZ、兼容清单和校验文件。详见[多版本发行](docs/RELEASE.md)。部分操作图标来自 Lucide，见<a href="docs/LUCIDE-LICENSE.txt">许可说明</a>。

</details>
