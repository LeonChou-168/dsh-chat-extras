# 多版本发行

每次预览版共用一个 Git 标签和一个包版本。用户按 DSH 完整版本选择一个 ZIP 或 TGZ。标准版使用仓库根目录，旧版包在构建时写入对应的宿主限制和功能开关。

## 本地验证

使用 Node.js 22 或更高版本、npm、tar、zip 和 unzip。在 macOS 或 Linux 仓库根目录执行：

```sh
npm test
npm run build:release
cd dist/demo.4/assets
shasum -a 256 -c SHA256SUMS
```

构建脚本逐包调用 `npm pack --ignore-scripts`，从同一份 TGZ 生成 ZIP，逐文件比对源码及两种解包结果。`dist/<标签>/assets` 存放发布附件，同级的 `release.md` 用作发行说明。

## 兼容范围

- 在根目录 `compatibility.json` 维护宿主范围、验证版本、客户端适配方式、侧聊来源、注释和历史编辑能力。同步更新 README 的下载表与使用指南。
- 标准版的最低宿主版本须与根目录 `package.json` 一致。旧版使用精确版本，同时写入 `engines.dsh` 和可选的 DSH peer，兼容只检查 peer 的旧加载器。
- 使用全新的隔离 Web 配置验证新目标。测试主侧聊四个方向、草稿保留和同一侧聊复用。支持重发的目标还要验证带附件修改首轮、重新启动和恢复，以及匿名请求被拒绝。纯客户端目标检查无编辑入口及 HTTP 路由。
- 所有构建共用 `dsh-chat-extras` 包名，保持 `private: true`。TGZ 供本地安装，兼容包只在 GitHub 分发。将来启用 npm 时，只为标准版配置独立的发布流程。

## GitHub

在 `package.json`、README 和发行标签中使用匹配的版本，如 `0.3.17-demo.4` 与 `demo.4`。推送标签会运行发行工作流，验证通过后创建包含全部附件的 GitHub 预览版草稿。检查草稿的四行下载表、版本范围和附件，再发布。重复运行遇到已存在的同名 Release 会停止。已公开的版本使用新标签修订。
