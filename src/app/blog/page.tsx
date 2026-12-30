import { getAllMarkdownPosts } from '@/features/blog/lib/markdown-posts';
import { BlogListClient } from './BlogListClient';

export default function BlogPage() {
  const posts = getAllMarkdownPosts();
  return <BlogListClient posts={posts} />;
}
