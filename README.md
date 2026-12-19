# VuePress Hope Blog

## 预览地址

[博客](https://blog.haipeng-lin.cn/)

本站基于 VuePress + vuepress-theme-hope 主题构建，进行了个性化定制：

- 简洁美观的 UI 设计
- 深色/浅色模式切换
- 集成 Twikoo 评论系统
- 集成 Umami 站点统计

## 使用教程

`shell

# 克隆代码

git clone git@github.com:haipeng-lin/vuepress-hope-blog.git

# 安装依赖

npm install

# 运行

npm docs:dev

# 部署

npm docs:build
`

## 目录结构

`src/
├── .vuepress/ # VuePress 配置
│ ├── config.ts # 主配置文件
│ ├── theme.ts # 主题配置
│ ├── image.ts # 图片地址统一配置（换图源只改这里）
│ ├── plugins/image-base.ts # 构建时把页面里的图片地址统一重写
├── AI/ # AI 相关文章
├── backend/ # 后端
├── note/ # 笔记
├── more/ # 更多
└── README.md # 首页

## 图片地址统一配置

全站图片（Markdown 正文、frontmatter 背景图、Vue 组件里的海报）都走同一份配置：

`src/.vuepress/image.ts`

```ts
// 图片基地址：唯一需要修改的地方
export const IMAGE_BASE_URL =
  "https://pub-acc77c0397fd48d9981228207d9c09e8.r2.dev";

// 历史图片域名：构建时会被统一重写到 IMAGE_BASE_URL
export const IMAGE_SOURCE_HOSTS = [
  "img.haipeng-lin.cn",
  "cdn.haipeng-lin.cn",
  "pub-acc77c0397fd48d9981228207d9c09e8.r2.dev",
];
```

**换图源时只需要改 `IMAGE_BASE_URL` 这一处**，然后重新构建部署即可：

```bash
npm run docs:build
```

生效原理（`src/.vuepress/plugins/image-base.ts`）：

1. `extendsPage`：重写原始 markdown 与 frontmatter（`bgImage`、`heroImage` 等）里的图片地址，
   顺带修好 `@vuepress/plugin-seo` 从正文抓取的 `og:image`
2. `extendsMarkdown`：重写渲染后的 `img src` / 链接 / 内嵌 HTML
3. Vue 组件（如 `Movie.vue`）用 `imageUrl()` 在渲染时换域名

说明：

- 文章里写旧域名（`https://img.haipeng-lin.cn/xxx.png`）也没问题，构建产物会自动指向新图源
- `https://cdn.jsdelivr.net/gh/haipeng-lin/blog-img/...` 这类 jsDelivr 图片**目前保持原样**；
  如果以后也迁到 R2，把该域名加进 `IMAGE_SOURCE_HOSTS` 即可（前提是 R2 里有同名文件）
