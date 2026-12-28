import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MEDIA } from '../config/media';
import { STORY } from '../data/shopData';

gsap.registerPlugin(ScrollTrigger);

export default function StorySection({ onOpenBooking }) {
  const sectionRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reveals = sectionRef.current?.querySelectorAll('[data-story-reveal]');
      if (reveals?.length) {
        gsap.from(reveals, {
          y: 36,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        });
      }

      if (imgRef.current) {
        gsap.fromTo(
          imgRef.current,
          { yPercent: -5 },
          {
            yPercent: 5,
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
      id="story"
      ref={sectionRef}
      className="bg-[#F1EEE8] text-[#141821] grid grid-cols-1 lg:grid-cols-[minmax(0,560px)_1fr] gap-12 lg:gap-20 items-start px-6 md:px-14 pt-24 md:pt-36"
    >
      <div className="flex flex-col items-start">
        <p
          data-story-reveal
          className="font-editorial italic text-2xl md:text-[32px] leading-tight text-[#141821] mb-4"
        >
          {STORY.label}
        </p>

        <h2
          data-story-reveal
          className="font-wide font-black text-5xl sm:text-6xl lg:text-[82px] leading-[0.9] tracking-[-0.02em] text-[#141821]"
        >
          {STORY.headlineLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>

        <p
          data-story-reveal
          className="mt-7 text-base md:text-[19px] leading-relaxed text-[#2B2F38] max-w-[500px]"
        >
          {STORY.body}
        </p>

        <button
          type="button"
          data-story-reveal
          onClick={() => onOpenBooking?.()}
          className="mt-8 bg-[#141821] hover:bg-[#433A2D] text-[#F1EEE8] font-wide font-bold text-xs md:text-sm px-8 py-4 tracking-[0.08em] transition-colors cursor-pointer"
        >
          {STORY.cta}
        </button>
      </div>

      <div className="relative overflow-hidden bg-[#1d1f24] aspect-[1532/1248] w-full">
        <div
          ref={imgRef}
          className="absolute -inset-y-[10%] inset-x-0 will-change-transform"
        >
          <img
            src={MEDIA.storyImage}
            alt="Barberya de Manila hot-towel straight-razor shave"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
