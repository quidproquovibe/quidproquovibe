import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HOW_IT_WORKS_STEPS } from '../data/content';
import { useReducedMotion } from '../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export const HowItWorksSection: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      if (!containerRef.current || !lineRef.current) return;

      gsap.fromTo(
        lineRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 72%',
            end: 'center 40%',
            scrub: 0.5,
          },
        }
      );

      gsap.from('.journey-step-card', {
        y: 24,
        opacity: 0,
        stagger: 0.1,
        duration: 0.55,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 75%',
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={containerRef}
      className="py-24 sm:py-32 bg-[#08191D] border-b border-[#29494D]/60"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-16">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
            HOW IT WORKS
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA]">
            Five clear steps from discovery to stewardship.
          </h2>
        </div>

        <div className="relative">
          {/* Desktop Animated Connecting Line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-7 left-6 right-6 h-[2px] bg-[#29494D]"
          >
            <div
              ref={lineRef}
              className="h-full bg-gradient-to-r from-[#68C9CD] to-[#BDE9E7] origin-left"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 relative z-10">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.number}
                className="journey-step-card flex flex-col rounded-2xl p-6 bg-[#102B30]/55 border border-[#29494D]"
              >
                <div className="w-14 h-14 rounded-xl bg-[#08191D] border border-[#68C9CD]/60 flex items-center justify-center font-mono-tabular text-sm font-semibold text-[#68C9CD] mb-6">
                  {step.number}
                </div>
                <h3 className="font-display text-xl font-bold text-[#F5FAFA] mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-[#9DBABC] leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
