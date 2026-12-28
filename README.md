# Barberya de Manila — Gupitan

Classic Filipino barbershop showcase built with React, Vite, Tailwind CSS v4, GSAP ScrollTrigger, and Lenis smooth scrolling.

## Getting Started

On Windows PowerShell, use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Build and lint:

```powershell
npm.cmd run build
npm.cmd run lint
```

## Media Assets

All asset paths are centralized in `src/config/media.js`:

| Key (`MEDIA`) | Path | Role |
| --- | --- | --- |
| `logo` | `public/images/logo-emblem.jpg` | Brand emblem (navbar, menu, booking, footer) |
| `heroStarter` | `public/images/walkin/frame-01-street.jpg` | Hero Layer 1 — street storefront |
| `heroMidpoint` | `public/images/walkin/hero-02-midpoint.jpg` | Hero Layer 2 — interior walk-in midpoint |
| `chairVideo` | `public/videos/chair-loop.mp4` | Hero Layer 3 — looping chair arrival video |
| `chairPoster` | `public/images/walkin/chair-poster.jpg` | Hero Layer 3 — video poster frame |
| `storyImage` | `public/images/story-shave.jpg` | Story section editorial photo |
| `cuts.slickBack` | `public/images/cuts/slick-back.jpg` | Hairstyle lookbook — Slick back |
| `cuts.buzzCut` | `public/images/cuts/buzz-cut.jpg` | Hairstyle lookbook — Buzz cut |
| `cuts.modernMullet` | `public/images/cuts/modern-mullet.jpg` | Hairstyle lookbook — Modern mullet |
| `cuts.curlyTop` | `public/images/cuts/curly-top.jpg` | Hairstyle lookbook — Curly top |

To swap any asset, replace the file at the path above or update its entry in `src/config/media.js`.
