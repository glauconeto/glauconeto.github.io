import rss from "@astrojs/rss";
import type { APIRoute } from "astro";

import { AUTHOR, SITE } from "../config";
import { excerpt } from "../utils/excerpt";
import { getPublishedPosts } from "../utils/posts";

export const GET: APIRoute = async (context) => {
  const posts = await getPublishedPosts();

  return rss({
    title: SITE.title,
    description: SITE.description,
    // Guaranteed by `site` in astro.config.ts.
    site: context.site!,
    // RSS 2.0 reserves <author> for an email address, so the byline goes in
    // Dublin Core instead. Feed readers understand both.
    xmlns: { dc: "http://purl.org/dc/elements/1.1/" },
    items: posts.map((post) => ({
      title: post.data.title,
      description: excerpt(post),
      pubDate: post.data.date,
      link: `/posts/${post.id}/`,
      categories: post.data.tags,
      customData: `<dc:creator><![CDATA[${AUTHOR.name}]]></dc:creator>`,
    })),
    customData: `<language>${SITE.lang}</language>`,
  });
};
