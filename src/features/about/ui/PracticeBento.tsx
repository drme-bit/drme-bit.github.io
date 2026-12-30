'use client';

import Image from 'next/image';
import { BentoCard } from './BentoCard';
import { HIGHLIGHTS } from './data';

export function PracticeBento() {
  return (
    <div className="grid gap-3 lg:grid-cols-6">
      {HIGHLIGHTS.map((highlight, index) => {
        const Icon = highlight.icon;
        const lead = index === 0;
        return (
          <BentoCard
            key={highlight.title}
            emphasis={lead}
            className={
              lead ? 'min-h-[400px] lg:col-span-4 lg:row-span-2' : 'min-h-[280px] lg:col-span-2'
            }
            eyebrow={
              <>
                <Icon size={12} aria-hidden="true" />
                <span>{highlight.eyebrow}</span>
              </>
            }
            title={highlight.title}
            description={highlight.desc}
            detail={highlight.detail}
            graphicLabel={highlight.imageAlt}
            graphic={
              <Image
                src={highlight.image}
                alt=""
                fill
                sizes={
                  lead ? '(max-width: 1024px) 100vw, 760px' : '(max-width: 1024px) 100vw, 380px'
                }
                quality={82}
                className="object-cover"
              />
            }
          />
        );
      })}
    </div>
  );
}
