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

## Swapping Photos or Walk-In Video

All media paths are centralized in `src/config/media.js` and served from `public/images/`:

- **Brand Emblem**: replace `public/images/logo-emblem.jpg`
- **Walk-In Scroll Sequence** (16:9 frames): replace `public/images/walkin/frame-01-street.jpg` through `frame-04-chair.jpg` (or add more frames to `MEDIA.walkinFrames`)
- **Optional Walk-In Video**: place an MP4/WebM file in `public/` (e.g. `public/video/walkin.mp4`) and set `MEDIA.walkinVideo = '/video/walkin.mp4'` in `src/config/media.js`
- **Story Photo**: replace `public/images/story-shave.jpg`
- **Hairstyle Lookbook** (3:4 portraits): replace the images in `public/images/cuts/` (`slick-back`, `buzz-cut`, `modern-mullet`, `curly-top`) and update extensions in `src/config/media.js` if needed
