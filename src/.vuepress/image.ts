/**
 * 全站图片资源配置（单一配置点）
 * ---------------------------------------------------------------
 * 以后要换图片源（Cloudflare R2 / 阿里云 OSS / 自建 Nginx ...），
 * **只需要改下面 IMAGE_BASE_URL 这一处**，然后重新构建部署即可。
 *
 * 生效范围：
 *  1. Markdown 里的图片 / 图片链接（含 HTML 写法）—— 构建时由 image-base 插件重写
 *  2. 页面 frontmatter 里的图片字段（bgImage / heroImage ...）—— 构建时重写
 *  3. Vue 组件里的图片地址（Movie.vue 等）—— 运行时用 imageUrl() 处理
 */

/** 图片基地址：唯一需要修改的地方 */
export const IMAGE_BASE_URL =
  "https://pub-acc77c0397fd48d9981228207d9c09e8.r2.dev";

/**
 * 历史图片域名：构建时会被统一重写到 IMAGE_BASE_URL。
 * 写文章时可以直接用其中任意一个域名（或直接用 R2 公共域名），
 * 最终访问的都是 IMAGE_BASE_URL。
 */
export const IMAGE_SOURCE_HOSTS = [
  "img.haipeng-lin.cn", // 旧 Cloudflare 图床（DNS 迁到阿里云后失效）
  "cdn.haipeng-lin.cn", // 旧图床/CDN 域名
  "pub-acc77c0397fd48d9981228207d9c09e8.r2.dev", // Cloudflare R2 公共域名
];

/**
 * 把一个图片地址重写到当前图片基地址。
 * 非图片域名（如 picture. / music. / status. 等）原样返回。
 */
export const rewriteImageUrl = (url: string): string => {
  if (!url) return url;

  const matched = /^(https?):\/\/([^/?#]+)(\/[^?#]*)?([?#].*)?$/i.exec(url);
  if (!matched) return url;

  const host = matched[2].toLowerCase();
  if (!IMAGE_SOURCE_HOSTS.includes(host)) return url;

  const pathname = matched[3] || "/";
  const suffix = matched[4] || "";

  return `${IMAGE_BASE_URL}${pathname}${suffix}`;
};

/**
 * 拼接图片地址（组件里用）：
 *   imageUrl("1766049328827.png")            -> 基地址/1766049328827.png
 *   imageUrl("https://img.haipeng-lin.cn/x.png") -> 基地址/x.png
 */
export const imageUrl = (file: string): string => {
  if (!file) return file;
  if (/^https?:\/\//i.test(file)) return rewriteImageUrl(file);
  return `${IMAGE_BASE_URL}/${file.replace(/^\/+/, "")}`;
};
