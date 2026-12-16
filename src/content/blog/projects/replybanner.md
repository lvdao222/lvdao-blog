---
title: ReplyBanner：给微信通知加一个 iOS 式快捷回复
link: replybanner
catalog: true
date: 2026-12-14 19:00:00
description: 一个 LSPosed 模块，把微信 8.0.80 车机通知里的 AUTO 回复通道接到普通通知上；不用打开聊天界面，直接回复。
cover: /img/covers/g09.webp
tags:
  - Android
  - LSPosed
  - 微信
  - Xposed
categories:
  - 项目
---

仓库：[lvdao222/ReplyBanner](https://github.com/lvdao222/ReplyBanner)

ReplyBanner 给微信通知加了一个类似 iOS 的快捷回复入口：收到消息后展开通知，直接输入文字发送回原会话，不用先点进聊天界面。

:::warning
当前是 **v0.1.0-preview.6 微信专用预览版**，面向 **Android 17**。已实测 ColorOS 17（一加 13）和澎湃 OS 4；vivo / OriginOS 还没验证。微信只验证了 **8.0.80 (3202)** 和 **8.0.80 (3220)** 两个构建，QQ 还没做。
:::

## 它解决什么

微信的普通通知本来没有标准 `RemoteInput`，所以系统通知栏上没有可直接输入的回复框。ReplyBanner 不替换原通知，也不改通知文案，只在原通知上追加一个回复 `Notification.Action`。

发送时走微信自己的发送通道，不打开聊天界面。发完以后模块会用相同的 tag / id 重发一次通知，把 SystemUI 的“发送中”状态清掉，这样同一个会话可以连续回复。

模块本身没有网络权限，不保存消息，也不做自动回复。

## 原理：借用微信的车机回复通道

微信 8.0.80 的普通通知没有 `RemoteInput`，但它保留了一条 **AUTO 车机回复通道**：

- 通知 extras 里的 `android.car.EXTENSIONS -> car_conversation` 带着 `remote_input` 和 `on_reply`
- 回复结果键是 `key_voice_reply_text`
- `on_reply` 指向 `MM_AUTO_REPLY_MESSAGE`，由 `MMAutoMessageReplyReceiver` 接收
- 接收器最后调用微信内部的发送方法

这条路径在普通手机上被三个车机门禁挡住。模块做五件事：

1. 在应用 classloader 里 hook `bu1.a.b/c/d` 或 `ys1.a.b/c/d`，让门禁返回 true；
2. 如果微信加载了 Tinker 补丁 dex，用 `context.getClassLoader()` 再挂一轮同样的 hook；
3. hook `NotificationManager.notify`，把 `car_conversation` 读出来；
4. 把 `remote_input` + `on_reply` 包装成普通 `Notification.Action`，追加到原通知；
5. hook `MMAutoMessageReplyReceiver`，发送后用相同 tag / id 重发通知，清除发送状态。

模块依赖的是微信 8.0.80 的 AUTO 通道和 Android 17 SystemUI 对标准 `RemoteInput` / `Notification.Action` 的渲染，不是 OPPO 私有适配。所以 Android 17 上理论上通用，但 vivo 对通知栏有额外定制，暂时没验证。

## 兼容性

| 环境 | 状态 |
|---|---|
| Android 17 + ColorOS 17（一加 13 `CPH2653`） | 已验证 |
| Android 17 + 澎湃 OS 4 | 已验证 |
| Android 17 + vivo / OriginOS | 未验证 |
| Android 16 及以下 | 未验证 |
| 微信 8.0.80 (3202) 构建 | 已验证 |
| 微信 8.0.80 (3220) 国内版构建 | 回复入口已验证；Tinker 补丁 classloader 已适配 |
| 其他微信 8.0.80 / 其他 versionCode | 未验证 |
| 其他微信版本 | 未验证 |

国内版微信和国际版 WeChat 都可能显示 `8.0.80`，但 `versionCode`、构建通道和推送链路不保证一致。**不要用 `versionName` 判断兼容性**，以诊断页里的 `versionCode` 和“已验证构建”为准。

微信升级后，混淆类名和门禁逻辑可能变化，hook 点也可能失效。到时候需要重新适配。

## 安装

1. 从 Releases 下载 `ReplyBanner.apk`，或者自己构建。
2. 安装 APK。
3. 打开 LSPosed → 模块 → ReplyBanner → 启用。
4. 作用域勾选微信 `com.tencent.mm`。
5. 强制停止微信后重新打开。

APK 本身只是 LSPosed 模块，不需要做成 Magisk 模块。

## 使用

1. 让微信在后台，收到一条消息；
2. 展开通知，点“回复”；
3. 输入文字并发送；
4. 消息回到对应会话。

文件传输助手属于自聊，微信本来就不发通知，不能用它测试通知回复。

## 诊断

安装后打开 **ReplyBanner**（桌面图标，或 LSPosed 模块页的设置入口），可以看到：

- 模块版本、设备 / ROM、Android 版本
- 微信 `versionName` / `versionCode` / 安装来源
- 是否识别为已验证构建 `8.0.80 (3202/3220)`
- 微信进程是否上报 Hook 状态（`6/6`）
- 是否捕获到 `car_conversation`
- “复制诊断信息”按钮，方便贴到 Issue

诊断状态依赖微信进程上报。如果显示“未收到微信进程上报”，重启微信后再点“刷新”。国内版和国际版同为 `8.0.80` 时，诊断页会直接显示 `versionCode`。

### 系统分身 / 多用户

- LSPosed 管理器通常只在主用户打开，作用域也建议在主用户配置。
- 诊断页只读**当前用户**的包信息；主用户读不到系统分身 / 工作资料里的微信。
- 如果微信在分身用户（例如 user 10），需要把 ReplyBanner APK 也安装到该用户，再在该用户里打开诊断页。
- 诊断页会显示“用户: 10”以及实际命中的 `AutoLogic` 类（3220 是 `ys1.a`）。

## 已知限制

- 只支持文本回复，不支持图片、语音、表情和引用。
- 只在微信 8.0.80 上验证，其他版本可能直接失效。
- 多个会话同时有通知时，发送后优先刷新最近一条带 Reply action 的通知；精确的 username 匹配还在完善。
- 回复后通知正文是否显示已发送内容，由微信 / ROM 决定，模块不保证。
- 部分 ROM（实测 ColorOS 17）会以 `sender policy` 丢弃微信发往模块的状态广播，诊断页的 Hook 状态可能停留在旧数据；以 LSPosed 日志为准。
- 国内版微信不支持 FCM，通知走腾讯自有通道或厂商推送；如果通知由 OEM 推送代发、微信主进程已被系统杀掉，或者国际版构建没有这段 AUTO 数据，就可能出现“没有回复按钮”或“有按钮但发送失败 / 转圈”。

## 隐私与风险

- 模块没有网络权限，不上传消息，不持久化消息内容。
- 只处理通知对象，不读取聊天数据库。
- 修改微信 / QQ 可能违反其服务条款，存在账号风控风险，请自行判断。
- 这是逆向互操作实现，与腾讯无关。

## Roadmap

- [x] 微信 8.0.80 文本快捷回复
- [ ] QQ 9.1.25 快捷回复（已定位到 `notification_reply_content` / `replyPendingIntent` 路径）
- [ ] 模块内总开关 / 分应用开关
- [ ] 更多微信版本适配
- [ ] 群聊、引用、@ 等边界行为

QQ 或微信新版本的适配需要真机日志和对应 APK，欢迎提 Issue 时附上版本号和 LSPosed 日志。

## 构建

依赖 JDK 17+、Android SDK Platform 36、Build-Tools 36、Xposed API 82，以及 `zip`、`keytool`：

```sh
export REPLYBANNER_SDK=/path/to/android-sdk
./build.sh
```

产物是 `build/ReplyBanner.apk`。首次构建会生成 `keystore/replybanner.keystore`，这是本地调试密钥，不要提交，也不要用于正式发布。

Apache License 2.0。
