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

// Optical-dolly focal point and consecutive zoom ratios matching walkin frame crops (1.35x, 1.85x, 2.55x)
const VANISH_X = 0.5;
const VANISH_Y = 0.57;
const SEG_RATIOS = [1.35, 1.3704, 1.3784];

function drawCoverSource(ctx, src, srcW, srcH, viewW, viewH, scale, alpha) {
  if (!srcW || !srcH || alpha <= 0.001) return;
  const baseScale = Math.max(viewW / srcW, viewH / srcH);
  const drawW = srcW * baseScale * scale;
  const drawH = srcH * baseScale * scale;
  const dx = viewW * VANISH_X - drawW * VANISH_X;
  const dy = viewH * VANISH_Y - drawH * VANISH_Y;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(src, dx, dy, drawW, drawH);
  ctx.restore();
}

function drawVignette(ctx, w, h) {
  const cx = w * 0.5;
  const cy = h * 0.48;
  const innerR = Math.min(w, h) * 0.34;
  const outerR = Math.max(w, h) * 0.78;
  const grad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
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

  const imagesRef = useRef([]);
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

    const render = (p) => {
      const { w, h } = sizeRef.current;
      if (!w || !h) return;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0F141E';
      ctx.fillRect(0, 0, w, h);

      const video = videoRef.current;
      if (MEDIA.walkinVideo && video && video.readyState >= 2 && video.videoWidth > 0) {
        drawCoverSource(ctx, video, video.videoWidth, video.videoHeight, w, h, 1, 1);
        drawVignette(ctx, w, h);
        return;
      }

      const imgs = imagesRef.current;
      const count = imgs.length;
      if (count === 0) return;

      if (count === 1) {
        const img = imgs[0];
        if (img?.complete && img.naturalWidth > 0) {
          drawCoverSource(ctx, img, img.naturalWidth, img.naturalHeight, w, h, 1 + p * 0.25, 1);
        }
        drawVignette(ctx, w, h);
        return;
      }

      const scaled = p * (count - 1);
      const seg = Math.min(Math.floor(scaled), count - 2);
      const t = clamp(scaled - seg, 0, 1);

      const outImg = imgs[seg];
      const inImg = imgs[seg + 1];
      const ratio = SEG_RATIOS[seg] ?? 1.36;
      const scaleOut = 1 + t * (ratio - 1);

      if (outImg?.complete && outImg.naturalWidth > 0) {
        drawCoverSource(ctx, outImg, outImg.naturalWidth, outImg.naturalHeight, w, h, scaleOut, 1);
      }

      const inAlpha = smoothstep(0.25, 0.8, t);
      if (inAlpha > 0.001 && inImg?.complete && inImg.naturalWidth > 0) {
        const scaleIn = scaleOut / ratio;
        drawCoverSource(ctx, inImg, inImg.naturalWidth, inImg.naturalHeight, w, h, scaleIn, inAlpha);
      }

      drawVignette(ctx, w, h);
    };

    const syncMetrics = (p) => {
      if (cueRef.current) {
        cueRef.current.style.opacity = String(clamp(1 - p / 0.06, 0, 1));
      }

      const markOpacity = Math.round(clamp((p - 0.14) / 0.1, 0, 1) * 100) / 100;
      const nextAtChair = p >= 0.88;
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
      render(progressRef.current);
    };

    resize();

    const frames = MEDIA.walkinFrames || [];
    imagesRef.current = frames.map((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (!disposed) render(progressRef.current);
      };
      img.src = src;
      return img;
    });

    const video = videoRef.current;
    const onVideoLoaded = () => {
      if (!disposed) render(progressRef.current);
    };
    if (MEDIA.walkinVideo && video) {
      video.addEventListener('loadeddata', onVideoLoaded);
      video.addEventListener('seeked', onVideoLoaded);
    }

    const st = ScrollTrigger.create({
      trigger: trackEl,
      start: 'top top',
      end: () => '+=' + Math.round(window.innerHeight * 1.25),
      scrub: true,
      onUpdate: (self) => {
        const p = clamp(self.progress, 0, 1);
        progressRef.current = p;

        if (MEDIA.walkinVideo && video && Number.isFinite(video.duration) && video.duration > 0) {
          const targetTime = p * video.duration;
          if (Math.abs(video.currentTime - targetTime) > 0.016) {
            video.currentTime = targetTime;
          }
        }

        render(p);
        syncMetrics(p);
      },
    });

    syncMetrics(st.progress || 0);
    render(st.progress || 0);

    window.addEventListener('resize', resize);

    return () => {
      disposed = true;
      st.kill();
      window.removeEventListener('resize', resize);
      if (MEDIA.walkinVideo && video) {
        video.removeEventListener('loadeddata', onVideoLoaded);
        video.removeEventListener('seeked', onVideoLoaded);
      }
    };
  }, []);

  return (
    <section id="top" ref={trackRef} className="relative h-[355vh] bg-[#0F141E]">
      <div id="stage" ref={stageRef} className="sticky top-0 h-screen w-full overflow-hidden bg-[#0F141E]">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        {MEDIA.walkinVideo && (
          <video
            ref={videoRef}
            src={MEDIA.walkinVideo}
            muted
            playsInline
            preload="auto"
            className="hidden"
          />
        )}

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

        {/* Ambient rising hot-towel steam mist over center chair */}
        <div
          aria-hidden="true"
          className={`absolute left-1/2 top-[42%] -translate-x-1/2 w-56 h-56 z-10 pointer-events-none transition-opacity duration-1000 ${
            atChair ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span
            className="absolute left-[28%] bottom-4 w-24 h-36 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(241,238,232,0.75)_0%,rgba(241,238,232,0)_72%)] blur-xl animate-[steamRise_5.5s_ease-in-out_infinite]"
          />
          <span
            style={{ animationDelay: '1.8s' }}
            className="absolute left-[18%] bottom-2 w-20 h-32 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(210,166,90,0.45)_0%,rgba(241,238,232,0)_72%)] blur-xl animate-[steamRise_6.2s_ease-in-out_infinite]"
          />
          <span
            style={{ animationDelay: '3.2s' }}
            className="absolute left-[46%] bottom-6 w-20 h-28 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(241,238,232,0.65)_0%,rgba(241,238,232,0)_72%)] blur-xl animate-[steamRise_5.8s_ease-in-out_infinite]"
          />
        </div>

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
