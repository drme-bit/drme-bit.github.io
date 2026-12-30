import { notFound } from 'next/navigation';
import {
  getAllMarkdownPosts,
  getMarkdownPostBySlug,
} from '@/features/blog/lib/markdown-posts';
import PostPageClient from './PostPageClient';

export function generateStaticParams() {
  return getAllMarkdownPosts().map((post) => ({ slug: post.slug }));
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getMarkdownPostBySlug(slug);
  if (!post) notFound();

  const all = getAllMarkdownPosts();
  const idx = all.findIndex((item) => item.slug === post.slug);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;

  return <PostPageClient post={post} prev={prev} next={next} />;
}
