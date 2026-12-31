import { phones, MAKES, pairs, slug, TYPES } from '../lib/data.ts';
import { list, path } from '../lib/articles.ts';
import dates from '../data/lastmod.json';
const mod = dates as Record<string, { date: string }>;
const news = await list('news'), guides = await list('guides');
const reads = [...(news.length ? ['/news/'] : []), ...(guides.length ? ['/guides/'] : []), ...[...news, ...guides].map(path)];
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/compare/', '/phones/', '/contact/', '/terms/', '/disclaimer/', '/advertising-disclosure/', '/about/', '/methodology/', '/privacy/', ...reads, ...TYPES.map((t) => t.path), ...MAKES.map((m) => m.path), ...pairs.map((p) => `/compare/${slug(p)}/`), ...phones.map((c) => `/phones/${c.id}/`)].map((u) => `<url><loc>https://sidebyphone.com${u}</loc>${mod[u] ? `<lastmod>${mod[u].date}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
