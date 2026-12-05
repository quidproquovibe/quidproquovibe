import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LEADERSHIP_RANKS } from '../data/content';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const RankBadge: React.FC<{ tier: number; accent: string }> = ({ tier, accent }) => {
  const sides = tier + 2;
  const radius = 26;
  const cx = 36;
  const cy = 36;
  const points = Array.from({ length: sides }, (_, i) => {
    const angle = (Math.PI * 2 * i) / sides - Math.PI / 2;
    return `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 72 72" className="w-16 h-16" aria-hidden="true">
      <circle
        cx="36"
        cy="36"
        r="33"
        fill="#08191D"
        stroke="#29494D"
        strokeWidth="1.5"
      />
      <polygon
        points={points}
        fill="none"
        stroke={accent}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="36" r="5.5" fill={accent} />
    </svg>
  );
};

export const LeadershipSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window !== 'undefined' && window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      if (!sectionRef.current || !trackRef.current) return;
      const scrollDistance = trackRef.current.scrollWidth - trackRef.current.clientWidth;
      if (scrollDistance <= 0) return;

      gsap.to(trackRef.current, {
        x: -Math.min(scrollDistance, 420),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 65%',
          end: 'bottom 45%',
          scrub: 0.6,
        },
      });
      gsap.from('.leadership-crest', {
        scale: 0.85,
        rotation: -14,
        stagger: 0.08,
        duration: 0.6,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="leadership"
      ref={sectionRef}
      className="py-24 sm:py-32 bg-[#08191D] border-b border-[#29494D]/60 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
              LEADERSHIP PROGRESSION
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA]">
              Earned through service and consistency.
            </h2>
          </div>
          <p className="text-sm text-[#9DBABC] max-w-md">
            Ranks recognize verified retail sales productivity and genuine leadership
            contributions—never recruitment headcount or guaranteed rank income.
          </p>
        </div>

        {/* Desktop Horizontal Track / Mobile Vertical Progression */}
        <div
          ref={trackRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-row gap-6 lg:w-max"
        >
          {LEADERSHIP_RANKS.map((rank) => (
            <article
              key={rank.id}
              className="group lg:w-[300px] shrink-0 rounded-2xl p-7 bg-[#102B30]/75 border border-[#29494D] hover:border-[#68C9CD]/70 transition-colors duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="leadership-crest transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6">
                    <RankBadge tier={rank.tier} accent={rank.accent} />
                  </div>
                  <span className="font-mono-tabular text-xs text-[#9DBABC]">
                    Tier 0{rank.tier}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-[#F5FAFA] mb-2">
                  {rank.name}
                </h3>
                <p className="text-sm text-[#9DBABC] leading-relaxed mb-6">
                  {rank.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-[#29494D]/70 text-xs text-[#BDE9E7]">
                {rank.focus}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
