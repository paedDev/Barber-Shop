import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MEDIA } from '../config/media';
import { CUTS } from '../data/shopData';

gsap.registerPlugin(ScrollTrigger);

export default function ServicesSection({ onSelectCut }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = sectionRef.current?.querySelectorAll('[data-cut-card]');
      if (cards?.length) {
        gsap.from(cards, {
          y: 90,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }

      const imgs = sectionRef.current?.querySelectorAll('[data-cut-img]');
      if (imgs?.length) {
        gsap.fromTo(
          imgs,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="px-5 md:px-7 pt-16 md:pt-20"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-2.5">
        {CUTS.map((cut) => (
          <button
            key={cut.id}
            type="button"
            data-cut-card
            onClick={() => onSelectCut?.(cut.title)}
            className="group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B8893A] cursor-pointer"
          >
            <div className="relative aspect-[268/318] overflow-hidden bg-[#9a9a98] w-full">
              <div
                data-cut-img
                className="absolute -inset-y-[10%] inset-x-0 will-change-transform"
              >
                <img
                  src={MEDIA.cuts[cut.key]}
                  alt={cut.title}
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>

            <h3 className="mt-3 font-wide font-black text-lg md:text-[22px] leading-tight text-[#141821] group-hover:text-[#B8893A] transition-colors">
              {cut.title}
            </h3>
            <p className="mt-0.5 text-sm md:text-[15px] text-[#30343d]">
              {cut.description}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
