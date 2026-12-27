/**
 * Site-level update log, shown on /history alongside article publish and revision events.
 * Add new entries at the top. Dates use the configured site timezone (YYYY-MM-DD).
 */

export interface SiteHistoryEntry {
  date: string;
  title: string;
  note: string;
}

export const siteHistory: SiteHistoryEntry[] = [
  {
    date: '2026-12-27',
    title: '新增更新历史页',
    note: '把文章发布、内容修订和站点功能变更汇总到同一条时间线，支持按类型筛选，并可直接跳到对应文章。',
  },
  {
    date: '2026-12-14',
    title: '链接网关、评论区兜底与安全头',
    note: '加入 /go 外链网关、Giscus 评论加载失败时的备用处理，以及 security.txt、_headers 与 _routes.json。',
  },
  {
    date: '2026-11-29',
    title: '加入一键构建部署脚本',
    note: '新增 deploy.ps1 / deploy.cmd，一条命令完成 Astro 构建并上传到 Cloudflare Pages。',
  },
  {
    date: '2026-11-28',
    title: '小窝上线',
    note: '基于 astro-koharu 定制：天蓝主题、图集、BGM 播放器、猫羽雫看板娘、Giscus 评论和 RSS。',
  },
];
