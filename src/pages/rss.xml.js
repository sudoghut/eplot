import rss from '@astrojs/rss';
import { siteConfig } from '../config';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const collection = 'blog';
  // id,slug,body,collection,data,render
  const blog = (await getCollection(collection))
    .filter((post) => !post.data.draft)
    .sort((a, b) => new Date(b.data.date).valueOf() - new Date(a.data.date).valueOf())
    // Feed readers only need recent items; the full archive made this feed huge.
    .slice(0, 50);
  return rss({
    // `<title>` field in output xml
    title: siteConfig.title,
    // `<description>` field in output xml
    description: siteConfig.description || siteConfig.slogan,
    // Pull in your project "site" from the endpoint context
    // https://docs.astro.build/en/reference/api-reference/#site
    site: context.site,
    // Array of `<item>`s in output xml
    // See "Generating items" section for examples using content collections and glob imports
    items: blog.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      link: context.site + collection + '/' + post.id,
      pubDate: post.data.date,
      // Full post bodies made this feed ~24 MB; feed readers and crawlers
      // poll it often, so ship only the description and link.
    })),
  });
}
