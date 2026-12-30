const meta = {
  slug: 'why-rust-over-java',
  title: 'Why I Moved My Backend from Java (Spring Boot) to Rust',
  date: '2026-12-30',
  readTime: '5 min read',
  category: 'Backend',
  icon: 'Server',
  coverImage: '/images/blog/why-rust-over-java.webp',
  excerpt:
    'The backend originally started on Java and Spring Boot — until JVM memory overhead made hosting expensive. Moving to Rust cut server footprint by an order of magnitude and sped up execution, even if writing it is noticeably harder.',
  summary:
    'Why I rewrote a working Spring Boot backend in Rust — trading framework comfort and rapid annotations for a tiny memory footprint, lower cloud bills, and faster execution.',
  tags: ['Rust', 'Java', 'Spring Boot', 'Backend', 'GraphQL'],
  featured: true,
  theme: {
    primary: '#f97316',
    bg: 'linear-gradient(180deg, #16110e 0%, #0d0b0a 50%, #1c130e 100%)',
    accent: '#fb923c',
    glow: 'rgba(249, 115, 22, 0.1)',
  },
};

export type PostMeta = typeof meta;
export default meta;
