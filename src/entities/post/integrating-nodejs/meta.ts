const meta = {
  slug: 'integrating-nodejs',
  title: 'Integrating a Node.js Backend',
  date: '2026-07-20',
  readTime: '5 min read',
  category: 'Backend',
  icon: 'Server',
  coverImage: '/images/blog/integrating-nodejs.webp',
  excerpt:
    'Moving beyond static sites — adding a Node.js API layer for authentication, rate limiting, and server-side logic.',
  summary:
    'How I extended this portfolio from a pure static site to a full-stack application with a Node.js backend.',
  tags: ['Node.js', 'Next.js', 'Firebase', 'API', 'TypeScript'],
  featured: false,
  theme: {
    primary: '#a78bfa',
    bg: 'linear-gradient(180deg, #13111c 0%, #0d0b14 50%, #1a1025 100%)',
    accent: '#a78bfa',
    glow: 'rgba(167, 139, 250, 0.1)',
  },
};

export type PostMeta = typeof meta;
export default meta;
