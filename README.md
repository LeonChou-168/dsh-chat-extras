<p align="center">
  <img src="icon.svg" width="76" height="76" alt="蓝紫双气泡">
</p>
<h1 align="center">对话增强 · DSH Chat Extras</h1>
<p align="center">在 DeepSeek Harness 里，选中原文逐条评论，在侧聊追问，或回到之前的提问重新编辑。</p>
<p align="center">
  <a href="https://github.com/LeonChou-168/dsh-chat-extras/releases/download/v0.5.0/dsh-chat-extras-v0.5.0.zip"><strong>下载 v0.5.0 · ZIP</strong></a>　·　<a href="#安装">安装</a>　·　<a href="docs/DETAIL.md">使用指南</a>　·　<a href="https://github.com/LeonChou-168/dsh-chat-extras/issues">反馈问题</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/cover-dark.png">
  <img src="assets/cover-light.png" alt="左侧主聊讨论笔记应用，右侧追问快捷键之外的记录方式。主聊草稿已收集来自两边的注释。">
</picture>

## 在原文旁追问

比如，你正在和 AI 讨论一款笔记应用，想保留「收件箱」的设计，但不确定「全局快捷键」是否合适。

1. **留在主聊。** 选中「收件箱」，点「添加到对话」，写下「先不做自动分类」。按 Enter 加入草稿，暂不发送。
2. **去侧聊追问。** 选中「全局快捷键」，点「在侧边聊天中提问」。每个主会话复用一个独立侧聊，下一次划选可以接着聊。
3. **只带回结论。** 侧聊里有个不错的建议？选中「划词浮层」，点「加回主对话」。现在可以把两条意见一起发给模型。

蓝色序号来自主聊，紫色来自侧聊。悬停预览评论，点击才高亮原文。选多了或选少了？编辑评论时点「重新划选」，选好后点「替换选文」，不用重写评论。

## 下一轮，只跟进没解决的事

打开已发消息的注释组，勾选已解决的意见。点右下角「…」，可以只看未解决项，也可以把它们追加到草稿，检查后再发送。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/review-dark.png">
  <img src="assets/review.png" width="385" alt="收件箱的意见已勾选，关于自定义快捷键的意见仍待跟进。">
</picture>

## 回到原来的提问

点提问旁的铅笔，直接修改正文、引用、注释、图片或文件。有历史版本时，点回形针旁的时钟，用左右箭头切换。每一版都可以继续改，点「返回」回到当前稿。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/versions-dark.png">
  <img src="assets/versions.png" width="522" alt="正在编辑历史提问 2/2，重发前可看到将替换后续 1 轮。">
</picture>

> **重发会在原会话中替换这轮提问和后续对话，改变模型接下来的输入。** 不新开分支，也不会撤销文件修改或工具操作。时钟能找回旧提问，不能恢复整段对话。

切换版本或会话时，未发送的修改分别保留。取消整次编辑、重发成功、刷新或退出后，临时修改会释放。如果重发时断线，插件会先核对提交结果，不会自动再发一遍。

## 安装

**宿主要求：DSH `>=0.3.0-rc.4`**。本版只提供标准包，已在 DSH Web `0.3.0-rc.4` 隔离环境中使用模拟回答验证。

1. 下载页首的 ZIP 并解压，把 `dsh-chat-extras` 文件夹放到准备长期保留的位置。
2. 在 DSH 插件管理中选择「本地安装」，选中同时包含 `package.json` 和 `cordis.patch.yml` 的文件夹。
3. 启用「对话增强」。如果 DSH 提示重启，请完全退出后重新打开。

首次启用时，插件会通过 DSH 插件管理器联网补装缺少的官方「侧栏对话」。已有侧聊沿用原版本和开关，两个插件可独立更新。若曾手动停用或移除侧聊，请在插件管理中恢复。详见[侧聊安装与更新](docs/DETAIL.md#侧聊安装与更新)。

[发行说明与校验文件](https://github.com/LeonChou-168/dsh-chat-extras/releases/tag/v0.5.0) · [旧版 DSH 的 demo.4 兼容包](https://github.com/LeonChou-168/dsh-chat-extras/releases/tag/demo.4)

<details>
<summary>从旧版升级，或用命令行安装</summary>

本地安装会链接到插件目录，请勿在安装后删除它。从旧版升级前，先备份原目录，保留好未发送的内容，再切换安装来源。同一配置只启用一份「对话增强」。

使用 Web 配置时，也可以在解压后的 `dsh-chat-extras` 目录的上一级运行：

```sh
dsh plugin --profile web add ./dsh-chat-extras
```

重启对应的 DSH 服务后生效。卸载时运行 `dsh plugin --profile web remove dsh-chat-extras`，再重启服务。

</details>

<details>
<summary>哪些内容会发给模型？</summary>

- **选文和评论**：加入草稿时不会发送。发送后，它们作为 Markdown 引用进入用户消息。比如：

  > 所选文本：全局快捷键<br>
  > 用户评论：希望能自定义按键。

- **侧聊**：跨栏传递的是选文和评论，并注明来源，不会自动复制另一边的整段聊天记录。两边仍共用工作区文件。
- **序号和勾选状态**：定位坐标与审阅状态按会话保存在本机。勾选「已解决」不会让模型忘记已经发送的评论。缺少原文坐标时，重复选文可能无法精确定位。
- **原始记录**：重发不会物理删除 DSH 的历史事件。单独的 `/rewind` 命令可能恢复部分文件；插件可能在 `DSH_HOME/chat-extras/rewind` 保存文件修改前的内容，请勿分享该目录。

</details>

<details>
<summary>开发与验证</summary>

包版本 <code>0.5.0</code>，Git 标签 <code>v0.5.0</code>。使用 Node.js 22 或更高版本。修改 `src/` 后重新生成客户端和宿主入口，不要直接编辑生成的 `client.js` 和 `index.js`。

```sh
npm run build
npm test
npm run build:release
```

测试无需安装依赖、启动 DSH 或调用模型。[构建与发行](docs/RELEASE.md) · [Lucide 图标许可](docs/LUCIDE-LICENSE.txt)

</details>
