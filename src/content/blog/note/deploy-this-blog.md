---
title: 这个博客是怎么部署的
link: deploy-this-blog
catalog: true
date: 2026-11-28 00:30:00
description: Astro 静态构建 + 免费托管 + 自定义域名 lvdao-nya.xyz 的部署记录。
cover: /img/covers/g05.webp
tags:
  - 部署
  - Astro
categories:
  - 笔记
---

## 构建

```bash
pnpm install
pnpm build   # 输出到 dist/
```

## 发新文章

1. 在 `src/content/blog/<分类>/` 下新建 `<slug>.md`；
2. 填好 frontmatter（`title`、`link`、`date`、`categories`、`tags`，可选 `cover`）；
3. 本地 `pnpm dev` 预览，推送后自动构建发布。

## 托管

纯静态站点，任何支持静态文件、自定义域名和自动 HTTPS 的免费托管都可以用。
