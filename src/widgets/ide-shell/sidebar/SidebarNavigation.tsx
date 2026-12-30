'use client';

import { useCallback, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, Check, ChevronRight, Home } from 'lucide-react';
import { useNav } from '@/app/providers/NavProvider';
import { GLOBAL_NAV } from '@/shared/config/navConfig';
import type { NavGroup, NavLeaf, NavRouteLink, NavSectionLink } from '@/shared/config/navTypes';
import { FiAtSign, FiGithub, FiLinkedin, SiDiscord } from '@/shared/ui/Icon';
import SearchBar, { type SearchItem } from '@/shared/ui/SearchBar/SearchBar';
import ScrollProgressBar from '@/shared/ui/ScrollProgressBar/ScrollProgressBar';
import { scrollToTarget, scrollToTop } from '@/widgets/smooth-scrolling/lenisStore';
import { profile, socialLinks } from '@/entities/profile';
import styles from './SidebarNavigation.module.scss';

const groups = GLOBAL_NAV.filter((item): item is NavGroup => item.type === 'group');
const routes = GLOBAL_NAV.filter((item): item is NavRouteLink => item.type === 'route');
const secondaryGroups = groups.filter((group) => group.id !== 'home');

const DEFAULT_SECTIONS: NavSectionLink[] = [
  { id: 'about', label: 'About', type: 'section', targetId: 'about' },
  { id: 'experience', label: 'Experience', type: 'section', targetId: 'experience' },
  { id: 'projects', label: 'Projects', type: 'section', targetId: 'projects' },
  { id: 'contact', label: 'Contact', type: 'section', targetId: 'contact' },
];

const socialIcons = { github: FiGithub, linkedin: FiLinkedin, discord: SiDiscord } as const;

function formatLabel(label: string): string {
  return label ? label[0].toUpperCase() + label.slice(1) : label;
}

interface SidebarNavigationProps {
  onNavigate?: () => void;
}

/** Site navigation + on-this-page outline live in the right-hand workspace panel. */
export default function SidebarNavigation({ onNavigate }: SidebarNavigationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { pageConfig, active, setActiveSection, visitedSectionIds } = useNav();

  const sections = useMemo(() => {
    const contextual = pageConfig?.contextItems?.filter(
      (item): item is NavSectionLink => item.type === 'section',
    );
    return contextual?.length ? contextual : DEFAULT_SECTIONS;
  }, [pageConfig]);

  const visitedCount = sections.filter((section) => visitedSectionIds.includes(section.id)).length;

  const goHome = useCallback(() => {
    onNavigate?.();
    if (pathname === '/') {
      // Mobile panels freeze Lenis while open; scroll after the unlock runs.
      window.setTimeout(() => scrollToTop(), 0);
    } else {
      router.push('/');
    }
  }, [pathname, router, onNavigate]);

  const navigateSection = useCallback(
    (section: NavSectionLink) => {
      setActiveSection(section.id);
      if (pageConfig?.onSectionClick) {
        pageConfig.onSectionClick(section.id);
      } else if (pathname === '/') {
        scrollToTarget(`#${section.targetId}`);
      } else {
        router.push(`/#${section.targetId}`);
      }
      onNavigate?.();
    },
    [pageConfig, pathname, router, setActiveSection, onNavigate],
  );

  const navigateLeaf = useCallback(
    (leaf: NavLeaf) => {
      if (leaf.type === 'section') {
        if (pathname === '/') {
          scrollToTarget(`#${leaf.targetId}`);
          setActiveSection(leaf.id);
        } else {
          router.push(`/#${leaf.targetId}`);
        }
      } else if (leaf.type === 'route') {
        if (leaf.href === '/') scrollToTop();
        else router.push(leaf.href);
      } else {
        leaf.onClick();
      }
      onNavigate?.();
    },
    [pathname, router, setActiveSection, onNavigate],
  );

  const searchItems = useMemo(() => {
    const list: SearchItem[] = [];
    groups.forEach((group) =>
      group.children.forEach((child) => {
        const base: SearchItem = {
          id: child.id,
          label: child.label,
          hint: child.description,
          icon: child.icon,
          group: group.label,
        };
        if (child.type === 'route') base.href = child.href;
        else if (child.type === 'section') base.sectionId = child.targetId;
        list.push(base);
      }),
    );
    routes.forEach((route) =>
      list.push({ id: route.id, label: route.label, icon: route.icon, href: route.href }),
    );
    pageConfig?.contextItems?.forEach((child) => {
      if (child.type === 'section') {
        list.push({ id: child.id, label: formatLabel(child.label), sectionId: child.targetId });
      } else if (child.type === 'route') {
        list.push({ id: child.id, label: child.label, href: child.href });
      }
    });
    return list;
  }, [pageConfig]);

  const handleSearchSelect = useCallback(
    (item: SearchItem) => {
      if (item.sectionId) {
        if (pathname === '/') {
          scrollToTarget(`#${item.sectionId}`);
          setActiveSection(item.sectionId);
        } else {
          router.push(`/#${item.sectionId}`);
        }
      } else if (item.href) {
        router.push(item.href);
      }
    },
    [pathname, router, setActiveSection],
  );

  const renderLeaf = (leaf: NavLeaf) => {
    const Icon = leaf.icon;
    const isActive =
      leaf.type === 'section'
        ? active.sectionId === leaf.id
        : leaf.type === 'route' &&
          (leaf.href === '/'
            ? pathname === '/'
            : leaf.match === 'exact'
              ? pathname === leaf.href
              : pathname.startsWith(leaf.href));

    const content = (
      <>
        {Icon && <Icon className={styles.rowIcon} size={17} aria-hidden="true" />}
        <span className={styles.rowText}>
          <span>{leaf.label}</span>
          {leaf.description && <small className={styles.rowHint}>{leaf.description}</small>}
        </span>
        <ArrowUpRight className={styles.rowArrow} size={13} aria-hidden="true" />
      </>
    );

    if (leaf.type === 'route') {
      return (
        <Link
          key={leaf.id}
          href={leaf.href}
          className={styles.row}
          data-active={isActive}
          aria-current={isActive ? 'page' : undefined}
          onClick={onNavigate}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        key={leaf.id}
        type="button"
        className={styles.row}
        data-active={isActive}
        aria-current={isActive ? 'location' : undefined}
        onClick={() => navigateLeaf(leaf)}
      >
        {content}
      </button>
    );
  };

  return (
    <div className={styles.root}>
      <div className={styles.search}>
        <SearchBar items={searchItems} onSelect={handleSearchSelect} />
      </div>

      <nav className={styles.nav} aria-label="Site navigation">
        <button
          type="button"
          className={styles.homeRow}
          data-active={pathname === '/'}
          aria-current={pathname === '/' ? 'page' : undefined}
          onClick={goHome}
        >
          <Home className={styles.rowIcon} size={17} aria-hidden="true" />
          <span className={styles.rowText}>
            <span>Home</span>
            <small className={styles.rowHint}>Back to the start of the page</small>
          </span>
          <ArrowUpRight className={styles.rowArrow} size={13} aria-hidden="true" />
        </button>

        <section className={styles.section} aria-label="On this page">
          <div className={styles.sectionHeader}>
            <span>On this page</span>
            <small>
              {visitedCount}/{sections.length}
            </small>
          </div>
          <div className={styles.progressWrap}>
            <ScrollProgressBar />
          </div>
          <div className={styles.sectionList}>
            {sections.map((section) => {
              const isActive = active.sectionId === section.id;
              const isVisited = visitedSectionIds.includes(section.id);
              return (
                <button
                  key={section.id}
                  type="button"
                  className={styles.sectionRow}
                  data-active={isActive}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => navigateSection(section)}
                >
                  <span className={styles.visitMark} data-visited={isVisited} aria-hidden="true">
                    {isVisited && <Check size={9} />}
                  </span>
                  <span className="flex-1 truncate">{formatLabel(section.label)}</span>
                </button>
              );
            })}
          </div>
        </section>

        {secondaryGroups.map((group) => {
          const GroupIcon = group.icon;
          return (
            <details key={group.id} className={styles.group} open>
              <summary className={styles.groupSummary}>
                {GroupIcon && (
                  <GroupIcon className={styles.rowIcon} size={17} aria-hidden="true" />
                )}
                <span>{formatLabel(group.label)}</span>
                <ChevronRight className={styles.chevron} size={14} aria-hidden="true" />
              </summary>
              <div className={styles.rows}>{group.children.map(renderLeaf)}</div>
            </details>
          );
        })}

        <section className={styles.section}>
          <h3 className={styles.heading}>More</h3>
          <div className={styles.rows}>{routes.map(renderLeaf)}</div>
        </section>
      </nav>

      <div className={styles.socials}>
        <span className={styles.heading}>Elsewhere</span>
        <nav aria-label="Social links" className={styles.socialLinks}>
          {socialLinks.map((link) => {
            const Icon = socialIcons[link.id];
            return (
              <a
                key={link.id}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className={styles.socialLink}
              >
                <Icon size={16} />
              </a>
            );
          })}
          <a href={`mailto:${profile.email}`} aria-label="Email" className={styles.socialLink}>
            <FiAtSign size={16} />
          </a>
        </nav>
      </div>
    </div>
  );
}
