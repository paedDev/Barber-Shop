import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MEDIA } from '../config/media';

gsap.registerPlugin(ScrollTrigger);

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

// 1.064 base overscan prevents edge gaps while Layer 2 enters at scale 0.94
const COVER_OVERSCAN = 1.064;

function drawCover(ctx, img, viewW, viewH, scale, alpha, vx, vy) {
  if (!img?.complete || !img.naturalWidth || !img.naturalHeight || alpha <= 0.001) return;
  const baseScale = Math.max(viewW / img.naturalWidth, viewH / img.naturalHeight) * COVER_OVERSCAN;
  const drawW = img.naturalWidth * baseScale * scale;
  const drawH = img.naturalHeight * baseScale * scale;
  const dx = viewW * vx - drawW * vx;
  const dy = viewH * vy - drawH * vy;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function drawVignette(ctx, w, h) {
  const grad = ctx.createRadialGradient(
    w * 0.5,
    h * 0.48,
    Math.min(w, h) * 0.34,
    w * 0.5,
    h * 0.48,
    Math.max(w, h) * 0.78,
  );
  grad.addColorStop(0, 'rgba(210, 166, 90, 0.03)');
  grad.addColorStop(0.55, 'rgba(15, 20, 30, 0.08)');
  grad.addColorStop(1, 'rgba(10, 12, 18, 0.44)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

export default function HeroWalkIn({ onOpenBooking, onNavigate, onScrollMetrics }) {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const cueRef = useRef(null);

  const starterImgRef = useRef(null);
  const midpointImgRef = useRef(null);
  const progressRef = useRef(0);
  const sizeRef = useRef({ w: 0, h: 0 });
  const metricsCbRef = useRef(onScrollMetrics);
  const lastMetricsRef = useRef({ markOpacity: -1, atChair: false });

  const [atChair, setAtChair] = useState(false);

  useEffect(() => {
    metricsCbRef.current = onScrollMetrics;
  }, [onScrollMetrics]);

  useEffect(() => {
    const trackEl = trackRef.current;
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!trackEl || !stageEl || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let disposed = false;

    const renderCanvas = (p) => {
      const { w, h } = sizeRef.current;
      if (!w || !h) return;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0F141E';
      ctx.fillRect(0, 0, w, h);

      if (p <= 0.5) {
        const t1 = clamp(p / 0.5, 0, 1);
        drawCover(ctx, starterImgRef.current, w, h, 1 + t1 * 0.38, 1, 0.5, 0.55);

        const midAlpha = smoothstep(0.2, 0.5, p);
        if (midAlpha > 0.001) {
          drawCover(ctx, midpointImgRef.current, w, h, 0.94 + 0.06 * midAlpha, midAlpha, 0.5, 0.54);
        }
      } else {
        const t2 = clamp((p - 0.5) / 0.38, 0, 1);
        drawCover(ctx, midpointImgRef.current, w, h, 1 + t2 * 0.42, 1, 0.5, 0.54);
      }

      drawVignette(ctx, w, h);
    };

    const syncStage = (p) => {
      if (cueRef.current) {
        cueRef.current.style.opacity = String(clamp(1 - p / 0.06, 0, 1));
      }

      const video = videoRef.current;
      if (video) {
        const vAlpha = smoothstep(0.66, 0.88, p);
        const vScale = 1.12 - 0.12 * vAlpha;
        video.style.opacity = String(vAlpha);
        video.style.transform = `scale(${vScale.toFixed(4)})`;

        if (p >= 0.68 && video.paused) {
          video.defaultMuted = true;
          video.muted = true;
          video.play().catch(() => {});
        } else if (p < 0.6 && !video.paused) {
          video.pause();
        }
      }

      const markOpacity = Math.round(clamp((p - 0.14) / 0.1, 0, 1) * 100) / 100;
      const nextAtChair = p >= 0.86;
      const prev = lastMetricsRef.current;

      if (Math.abs(markOpacity - prev.markOpacity) >= 0.01 || nextAtChair !== prev.atChair) {
        lastMetricsRef.current = { markOpacity, atChair: nextAtChair };
        if (nextAtChair !== prev.atChair) {
          setAtChair(nextAtChair);
        }
        metricsCbRef.current?.({ markOpacity, atChair: nextAtChair });
      }
    };

    const resize = () => {
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
      renderCanvas(progressRef.current);
    };

    resize();

    const loadImg = (src) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (!disposed) renderCanvas(progressRef.current);
      };
      img.src = src;
      return img;
    };

    starterImgRef.current = loadImg(MEDIA.heroStarter);
    midpointImgRef.current = loadImg(MEDIA.heroMidpoint);

    const videoEl = videoRef.current;
    const onCanPlay = () => {
      if (videoEl && progressRef.current >= 0.68 && videoEl.paused) {
        videoEl.defaultMuted = true;
        videoEl.muted = true;
        videoEl.play().catch(() => {});
      }
    };
    if (videoEl) {
      videoEl.defaultMuted = true;
      videoEl.muted = true;
      videoEl.addEventListener('canplay', onCanPlay);
    }

    const st = ScrollTrigger.create({
      trigger: trackEl,
      start: 'top top',
      end: () => '+=' + Math.round(window.innerHeight * 1.25),
      scrub: true,
      onUpdate: (self) => {
        const p = clamp(self.progress, 0, 1);
        progressRef.current = p;
        renderCanvas(p);
        syncStage(p);
      },
    });

    const initialP = clamp(st.progress || 0, 0, 1);
    progressRef.current = initialP;
    renderCanvas(initialP);
    syncStage(initialP);

    window.addEventListener('resize', resize);

    return () => {
      disposed = true;
      st.kill();
      window.removeEventListener('resize', resize);
      videoEl?.removeEventListener('canplay', onCanPlay);
    };
  }, []);

  return (
    <section id="top" ref={trackRef} className="relative h-[355vh] bg-[#0F141E]">
      <div id="stage" ref={stageRef} className="sticky top-0 h-screen w-full overflow-hidden bg-[#0F141E]">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        <video
          ref={videoRef}
          poster={MEDIA.chairPoster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          style={{ opacity: 0, transform: 'scale(1.12)' }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none will-change-transform"
        >
          <source src={MEDIA.chairVideoWebm} type="video/webm" />
          <source src={MEDIA.chairVideo} type="video/mp4" />
        </video>

        {/* Scroll cue */}
        <div
          ref={cueRef}
          className="absolute bottom-8 md:bottom-10 inset-x-0 z-10 flex flex-col items-center gap-2 pointer-events-none select-none"
        >
          <span className="font-wide text-xs md:text-sm tracking-[0.14em] font-bold text-[#F1EEE8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
            SCROLL TO STEP INSIDE
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5 text-[#F1EEE8] animate-[nudge_1.8s_ease-in-out_infinite]"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>

        {/* Bottom gradient shade on chair arrival */}
        <div
          aria-hidden="true"
          className={`shade absolute inset-x-0 bottom-0 h-[48%] z-10 bg-gradient-to-t from-[#0a0c12]/85 via-[#0a0c12]/35 to-transparent pointer-events-none transition-opacity duration-700 ${
            atChair ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Arrival payoff */}
        <div
          className={`absolute bottom-12 md:bottom-16 inset-x-0 z-20 px-6 flex flex-col items-center text-center transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${
            atChair
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-5 pointer-events-none'
          }`}
        >
          <p className="font-editorial italic text-4xl md:text-[52px] text-[#F1EEE8] tracking-tight drop-shadow-[0_2px_16px_rgba(0,0,0,0.5)]">
            Your chair is ready.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onOpenBooking}
              className="bg-[#B8893A] hover:bg-[#D2A65A] text-[#141821] font-wide font-extrabold text-xs md:text-sm px-7 py-3.5 tracking-[0.08em] transition-colors cursor-pointer"
            >
              BOOK NOW
            </button>
            <button
              type="button"
              onClick={() => onNavigate('#prices')}
              className="border border-[#F1EEE8]/55 bg-[#0F141E]/25 backdrop-blur-sm hover:bg-[#F1EEE8]/15 text-[#F1EEE8] font-wide font-bold text-xs md:text-sm px-7 py-3.5 tracking-[0.08em] transition-colors cursor-pointer"
            >
              SEE PRICES
            </button>
            <button
              type="button"
              onClick={() => onNavigate('#story')}
              className="border border-[#F1EEE8]/55 bg-[#0F141E]/25 backdrop-blur-sm hover:bg-[#F1EEE8]/15 text-[#F1EEE8] font-wide font-bold text-xs md:text-sm px-7 py-3.5 tracking-[0.08em] transition-colors cursor-pointer"
            >
              OUR STORY
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
