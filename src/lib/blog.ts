import { type CollectionEntry, getCollection } from "astro:content";

export type BlogPost = CollectionEntry<"blog">;

export async function getBlogPosts(): Promise<BlogPost[]> {
  return getCollection("blog");
}

export async function getSortedBlogPosts(): Promise<BlogPost[]> {
  const posts = await getBlogPosts();
  return posts.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}
