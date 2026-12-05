import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export const PhilosophySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const leftRingRef = useRef<HTMLDivElement>(null);
  const rightRingRef = useRef<HTMLDivElement>(null);
  const coreGlowRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'latin' | 'value'>('value');

  useEffect(() => {
    if (reducedMotion) {
      setPhase('value');
      return;
    }

    const ctx = gsap.context(() => {
      if (!sectionRef.current || !leftRingRef.current || !rightRingRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          end: 'center 42%',
          scrub: 0.7,
          onUpdate: (self) => {
            setPhase(self.progress > 0.52 ? 'value' : 'latin');
          },
        },
      });

      tl.fromTo(
        leftRingRef.current,
        { x: -72 },
        { x: 26, ease: 'power2.out' },
        0
      )
        .fromTo(
          rightRingRef.current,
          { x: 72 },
          { x: -26, ease: 'power2.out' },
          0
        )
        .fromTo(
          coreGlowRef.current,
          { opacity: 0.15, scale: 0.7 },
          { opacity: 0.9, scale: 1.08, ease: 'power2.out' },
          0.15
        );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-24 sm:py-32 bg-[#08191D] border-b border-[#29494D]/60 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
        {/* Left Visual: Scroll-Controlled Intersecting GIVE / GAIN Rings */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[460px] h-[280px] sm:h-[320px] flex items-center justify-center">
            <div
              ref={coreGlowRef}
              aria-hidden="true"
              className="absolute w-32 h-32 rounded-full bg-[#68C9CD]/25 blur-2xl pointer-events-none"
            />

            {/* GIVE Ring */}
            <div
              ref={leftRingRef}
              style={reducedMotion ? { transform: 'translateX(24px)' } : undefined}
              className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border-2 border-[#68C9CD] bg-[#68C9CD]/[0.06] flex flex-col items-center justify-center shadow-[0_0_45px_rgba(104,201,205,0.14)]"
            >
              <span className="font-display text-xl sm:text-2xl font-bold tracking-[0.18em] text-[#F5FAFA]">
                GIVE
              </span>
              <span className="text-xs text-[#9DBABC] mt-1">Contribution</span>
            </div>

            {/* GAIN Ring */}
            <div
              ref={rightRingRef}
              style={reducedMotion ? { transform: 'translateX(-24px)' } : undefined}
              className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border-2 border-[#BDE9E7] bg-[#BDE9E7]/[0.05] flex flex-col items-center justify-center shadow-[0_0_45px_rgba(189,233,231,0.12)]"
            >
              <span className="font-display text-xl sm:text-2xl font-bold tracking-[0.18em] text-[#BDE9E7]">
                GAIN
              </span>
              <span className="text-xs text-[#9DBABC] mt-1">Opportunity</span>
            </div>
          </div>

          <div className="mt-4 text-center">
            <p className="font-display text-lg sm:text-xl font-semibold text-[#F5FAFA] transition-opacity duration-300">
              {phase === 'latin' ? 'Something for something.' : 'Value for value.'}
            </p>
            <p className="text-xs text-[#9DBABC] mt-1">
              Mutual value creation through genuine service and skill
            </p>
          </div>
        </div>

        {/* Right Copy */}
        <div className="lg:col-span-6">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-5">
            THE MEANING BEHIND OUR NAME
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#9DBABC] mb-4">
            <span className="font-display font-semibold text-[#F5FAFA]">quid pro quo.</span>
            <span aria-hidden="true">·</span>
            <span>Latin</span>
            <span aria-hidden="true">·</span>
            <span>Something for something.</span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight leading-[1.05] text-[#F5FAFA] mb-6">
            Value for <span className="text-[#68C9CD]">value.</span>
          </h2>

          <p className="text-base sm:text-lg text-[#9DBABC] leading-relaxed mb-8">
            We believe meaningful growth begins with mutual value. When people contribute
            knowledge, skills, effort and genuine service, they create opportunities for
            themselves and others.
          </p>

          <div className="p-6 rounded-2xl bg-[#102B30]/60 border border-[#29494D]">
            <p className="text-sm sm:text-base text-[#F5FAFA] leading-relaxed">
              We&apos;re building an ecosystem that connects trading, education,
              entrepreneurship and leadership—a place to develop your skills, discover
              opportunities and grow alongside others without guaranteed returns or
              shortcuts.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
