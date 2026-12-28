import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const quartOut = (t) => 1 - Math.pow(1 - t, 4);

const getDocumentTop = (el) => el.getBoundingClientRect().top + window.scrollY;

export function useLenisGsap() {
  const lenisRef = useRef(null);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      autoRaf: false,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off('scroll', ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const pause = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const resume = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollToTarget = useCallback((hash) => {
    let target = 0;

    if (hash && hash !== '#top' && hash !== 'top') {
      if (hash === '#prices') {
        const pricesTrack = document.getElementById('pricesTrack');
        if (pricesTrack) {
          const offset = window.innerWidth >= 1024 ? Math.round(window.innerHeight * 0.72) : 0;
          target = getDocumentTop(pricesTrack) + offset;
        } else {
          const pricesEl = document.getElementById('prices');
          if (pricesEl) target = getDocumentTop(pricesEl);
        }
      } else {
        const el =
          document.getElementById(hash.replace(/^#/, '')) ||
          (hash.startsWith('#') ? document.querySelector(hash) : null);
        if (el) target = getDocumentTop(el);
      }
    }

    const lenis = lenisRef.current;
    if (lenis) {
      lenis.start();
      lenis.scrollTo(target, {
        duration: 2.0,
        easing: quartOut,
        force: true,
      });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  }, []);

  return { scrollToTarget, pause, resume, lenisRef };
}
