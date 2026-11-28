---
title: AstrBot 猫羽雫：住在 QQ 群里的猫娘
link: astrbot-shizuku
catalog: true
date: 2026-11-25 20:00:00
description: 基于 AstrBot 搭的 QQ 机器人猫羽雫，记录搭建思路和平时修过的问题。
cover: /img/covers/bear.webp
tags:
  - 猫羽雫
  - AstrBot
categories:
  - 项目
---

猫羽雫是跑在 [AstrBot](https://github.com/AstrBotDevs/AstrBot) 上的 QQ 机器人，平时在群里陪大家聊天、发表情包、偶尔唱歌。

## 最近修过的问题

- 表情包发送会吞掉同一轮的文字消息；
- 机器人误把自己或其他 bot 的消息当成用户消息，导致重复回复；
- 敏感内容拦截把正常回复也一起拦掉。

后续会把每个问题的排查过程单独写成笔记。
