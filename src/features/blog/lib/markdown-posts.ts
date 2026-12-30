import fs from 'node:fs';
import path from 'node:path';

export interface MarkdownHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface MarkdownPost {
  slug: string;
  title: string;
  date: string;
  formattedDate: string;
  readTime: string;
  category: string;
  excerpt: string;
  summary: string;
  tags: string[];
  featured: boolean;
  coverImage?: string;
  content: string;
  headings: MarkdownHeading[];
}

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^a-z0-9а-яё\s-]/gi, '')
    .trim()
    .replace(/\s+/g, '-');
}

function estimateReadTime(markdown: string): string {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[^\wа-яё]+/gi, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function extractHeadings(markdown: string): MarkdownHeading[] {
  const headings: MarkdownHeading[] = [];
  let inFence = false;
  for (const rawLine of markdown.split('\n')) {
    const line = rawLine.trim();
    if (line.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{2,3})\s+(.+)$/.exec(line);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].trim();
    headings.push({ id: slugifyHeading(text), text, level });
  }
  return headings;
}

function parseFrontmatter(raw: string): { meta: Record<string, string | string[] | boolean>; body: string } {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) return { meta: {}, body: normalized.trim() };

  const meta: Record<string, string | string[] | boolean> = {};
  for (const line of match[1].split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colon = trimmed.indexOf(':');
    if (colon === -1) continue;
    const key = trimmed.slice(0, colon).trim();
    const rawValue = trimmed.slice(colon + 1).trim();

    if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      meta[key] = rawValue
        .slice(1, -1)
        .split(',')
        .map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else if (rawValue === 'true' || rawValue === 'false') {
      meta[key] = rawValue === 'true';
    } else {
      meta[key] = rawValue.replace(/^['"]|['"]$/g, '');
    }
  }

  return { meta, body: match[2].trim() };
}

function formatDate(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function readPostFile(filename: string): MarkdownPost | null {
  if (!filename.endsWith('.md')) return null;
  const slug = filename.replace(/\.md$/, '');
  const fullPath = path.join(POSTS_DIR, filename);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const { meta, body } = parseFrontmatter(raw);

  const title = typeof meta.title === 'string' ? meta.title : slug;
  const date = typeof meta.date === 'string' ? meta.date : '';
  const category = typeof meta.category === 'string' ? meta.category : 'Dev';
  const excerpt = typeof meta.excerpt === 'string' ? meta.excerpt : '';
  const summary = typeof meta.summary === 'string' ? meta.summary : excerpt;
  const tags = Array.isArray(meta.tags) ? meta.tags : [];
  const featured = meta.featured === true;
  const coverImage = typeof meta.cover === 'string' ? meta.cover : undefined;
  const readTime =
    typeof meta.readTime === 'string' && meta.readTime ? meta.readTime : estimateReadTime(body);

  return {
    slug,
    title,
    date,
    formattedDate: formatDate(date),
    readTime,
    category,
    excerpt,
    summary,
    tags,
    featured,
    coverImage,
    content: body,
    headings: extractHeadings(body),
  };
}

/** Load every `.md` file from `content/posts/`, newest first. */
export function getAllMarkdownPosts(): MarkdownPost[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const files = fs.readdirSync(POSTS_DIR).filter((file) => file.endsWith('.md'));
  return files
    .map(readPostFile)
    .filter((post): post is MarkdownPost => post !== null)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export function getMarkdownPostBySlug(slug: string): MarkdownPost | null {
  const safeSlug = slug.replace(/[^a-z0-9-_]/gi, '');
  const filePath = path.join(POSTS_DIR, `${safeSlug}.md`);
  if (!fs.existsSync(filePath)) return null;
  return readPostFile(`${safeSlug}.md`);
}
