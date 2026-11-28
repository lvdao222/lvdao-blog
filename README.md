# lvdao-nya.xyz

滤叨（lvdao222）的个人博客 **「猫羽雫的小窝」**，线上地址：<https://lvdao-nya.xyz>

基于开源主题 [astro-koharu](https://github.com/cosZone/astro-koharu)（作者 [cosZone](https://github.com/cosZone)）定制，
天蓝色猫羽雫风格。

## 本站做了什么

- 天蓝色主题配色，favicon / 头像换成双手比耶的雫
- 本地歌单（51 首 + 8 首雫的 AI 翻唱），独立播放器页 `/player/`
- 图集页 `/gallery`
- 左下角猫羽雫看板娘：点击有语音，按时间打招呼，连点 10 下有彩蛋，输入 `nya` 切换猫爪鼠标
- BGM 播放时雫说话会自动压低音量
- 12 月自动开启冬日飘雪（可用 `?winter=on` / `?winter=off` 强制开关）
- [giscus](https://giscus.app) 评论，数据存在本仓库的 Discussions

## 本地开发

需要 Node.js 20+ 和 pnpm。

```bash
pnpm install
pnpm dev          # http://localhost:4321
pnpm build        # 输出到 dist/
```

文章放在 `src/content/blog/`，站点配置集中在 `config/site.yaml`。

## 部署

静态托管在 [Cloudflare Pages](https://pages.cloudflare.com)（免费套餐），自定义域名在 Spaceship 购买，
DNS 由 Cloudflare 托管，HTTPS 证书自动签发。

```bash
pnpm build
npx wrangler pages deploy dist --project-name=lvdao-nya --branch=main
```

## 许可证

本项目衍生自 astro-koharu，遵循 **[AGPL-3.0](./LICENSE)**。
你可以自由使用、修改和部署，但衍生作品也必须以 AGPL-3.0 开源。

主题原项目采用 AGPL-3.0 的说明见 [cosZone/astro-koharu](https://github.com/cosZone/astro-koharu)。
