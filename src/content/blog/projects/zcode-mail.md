---
title: ZCode-mail：给 ZCode 用的邮件插件
link: zcode-mail
catalog: true
date: 2026-11-27 20:00:00
description: IMAP 收信 + Gmail API（HTTPS 443）发信，纯 Python 标准库零依赖，SMTP 端口被拦也能发。
cover: /img/covers/kimono.webp
tags:
  - ZCode
  - 插件
  - 邮件
categories:
  - 项目
---

仓库：[lvdao222/ZCode-mail](https://github.com/lvdao222/ZCode-mail)

## 它做什么

给 [ZCode](https://zcode.z.ai) 用的邮件插件，让助手可以直接**读信、搜信、回信、发信、落盘附件**。纯 Python 标准库实现，零依赖，装完即用。

## 双通道发信

- 收信走 **IMAP**；
- 发信优先 **SMTP**，端口被网络拦截时自动改走 **Gmail API over HTTPS 443**。

同一套账号密码，在 IMAP 通而 SMTP 不通的网络环境下也能发信。

## 装了什么

一次安装得到 **7 个斜杠命令**、**11 个 MCP 工具**、**1 个技能**：

| 命令 | 说明 |
|---|---|
| `/mail` | 总入口，一句话说清要做什么，自动分派 |
| `/mail-install` | 装插件、核对状态文件、确认工具加载 |
| `/mail-setup` | 引导配置账号、应用专用密码、发信通道并发测试信 |
| `/mail-check` | 只读体检：收信、发信、令牌、收件箱规模 |
| `/mail-unread` | 未读摘要，按「要回 / 待处理 / 可跳过」分组 |
| `/mail-send` | 发信，默认先 `dry_run` 预览等确认 |
| `/mail-reply` | 回信，保留线程头，默认先预览等确认 |

## 快速开始

把下面这段粘进 ZCode 对话框，剩下的交给助手：

```text
读一下 https://raw.githubusercontent.com/lvdao222/ZCode-mail/main/BOOTSTRAP.md
然后照着帮我把邮件插件装好、邮箱配好，最后发一封测试信给我确认收到。
```

它不会让你把密码粘进聊天，也不会没验证就说装好了。
