'use client';

import { useRouter } from 'next/navigation';
import { useRef, forwardRef, useImperativeHandle } from 'react';
import { blog } from '@/features/blog/lib';
import { FiArrowRight } from '@/shared/ui/Icon';
import { BlogCard, BlogRowCard } from './BlogCard';
import styles from './Blog.module.scss';

export const Blog = forwardRef<HTMLDivElement, { router?: ReturnType<typeof useRouter> }>(
  function Blog({ router: routerProp }, ref) {
    const defaultRouter = useRouter();
    const router = routerProp ?? defaultRouter;
    const wrapperRef = useRef<HTMLDivElement>(null);
    const sectionRef = useRef<HTMLDivElement>(null);

    // Sort newest first: latest post is shown large on the left, the rest as compact rows on the right
    const sorted = [...blog.all].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
    const [latest, ...rest] = sorted;
    const sidePosts = rest.slice(0, 3);

    useImperativeHandle(ref, () => wrapperRef.current!);

    return (
      <div ref={wrapperRef} className={styles.wrapper}>
        <section id="blog" ref={sectionRef} className={styles.section}>
          <div className={styles.header}>
            <div className="flex items-end gap-3">
              <h2 className={styles.headerTitle}>
                Notes from the{' '}
                <span className="relative inline-block">
                  build
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 16"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-1 left-0 h-[10px] w-full text-[var(--text)] opacity-65"
                  >
                    <path
                      d="M3 10 C 46 3, 124 3, 177 9 M 18 14 C 68 9, 134 9, 166 13"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
              {/* Hand-drawn pen nib doodle */}
              <svg
                aria-hidden="true"
                viewBox="0 0 36 36"
                width="28"
                height="28"
                fill="none"
                className="mb-1 hidden shrink-0 text-[var(--text-dim)] sm:block"
              >
                <path
                  d="M27 5 L31 9 L13 27 L6 29 L8 22 L27 5 Z M23 9 L27 13 M5 31 C 11 31, 17 30, 24 31"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className={styles.headerSub}>Things I learned while shipping software.</p>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-10">
            {latest && <BlogCard post={latest} large />}

            {sidePosts.length > 0 && (
              <div className="flex flex-col divide-y divide-[var(--border)]">
                {sidePosts.map((post) => (
                  <BlogRowCard key={post.slug} post={post} />
                ))}
              </div>
            )}
          </div>

          <div className={styles['blog-footer']}>
            <button className={styles['blog-view-all']} onClick={() => router.push('/blog')}>
              <span>Browse all notes</span>
              <FiArrowRight size={13} />
            </button>
          </div>
        </section>
      </div>
    );
  },
);

Blog.displayName = 'Blog';
