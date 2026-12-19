import type { Plugin } from "vuepress";
import { IMAGE_SOURCE_HOSTS, rewriteImageUrl } from "../image";

/**
 * 构建时把页面里所有图片地址统一重写到 IMAGE_BASE_URL。
 *
 * - Markdown 图片 / 链接：重写 src、href
 * - 内嵌 HTML（<img src="...">）：重写其中的地址
 * - frontmatter 里的图片字段（bgImage、heroImage ...）：重写
 *
 * 这样文章里即使写着旧域名（img.haipeng-lin.cn），构建产物也只会访问当前图片源。
 */
export const imageBasePlugin = (): Plugin => ({
  name: "image-base",

  extendsPage(page) {
    const frontmatter = page.frontmatter as Record<string, unknown> | undefined;
    if (frontmatter) {
      for (const key of Object.keys(frontmatter)) {
        const value = frontmatter[key];
        if (typeof value !== "string") continue;

        const next = rewriteImageUrl(value);
        if (next !== value) frontmatter[key] = next;
      }
    }

    // 重写原始 markdown 里的图片地址：
    // 1. 渲染出来的正文图片地址正确
    // 2. @vuepress/plugin-seo 是从原始正文里抓 og:image 的，不改这里的话
    //    社交分享用的 og:image 还会指向旧图床
    if (typeof page.content === "string") {
      page.content = page.content.replace(
        /https?:\/\/[^/"'\s)]+/gi,
        (matched: string) => {
          const host = matched.replace(/^https?:\/\//i, "").toLowerCase();
          return IMAGE_SOURCE_HOSTS.includes(host)
            ? rewriteImageUrl(matched)
            : matched;
        }
      );
    }
  },

  extendsMarkdown(md) {
    md.core.ruler.push("image_base", (state) => {
      const walk = (tokens: any[]): void => {
        for (const token of tokens) {
          if (token.type === "image") {
            // image token 的属性是 [["src", url], ["alt", ...], ...]
            const src = token.attrGet?.("src");
            if (typeof src === "string") {
              token.attrSet?.("src", rewriteImageUrl(src));
            }
          } else if (token.type === "link_open" && token.attrs) {
            const attr = token.attrs.find(
              (item: string[]) => item[0] === "href"
            );
            if (attr && typeof attr[1] === "string") {
              attr[1] = rewriteImageUrl(attr[1]);
            }
          } else if (
            token.type === "html_inline" ||
            token.type === "html_block"
          ) {
            token.content = token.content.replace(
              /https?:\/\/[^"')\s>]+/gi,
              (matched: string) => rewriteImageUrl(matched)
            );
          }

          if (token.children) walk(token.children);
        }
      };

      walk(state.tokens);
    });
  },
});
