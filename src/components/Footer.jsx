import { MEDIA } from '../config/media';
import { SHOP } from '../data/shopData';

export default function Footer({ onGoTop }) {
  return (
    <footer className="bg-[#F1EEE8] text-[#141821] border-t border-[#141821]/10 px-6 md:px-14 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex items-center gap-3.5">
          <img
            src={MEDIA.logo}
            alt={SHOP.fullTitle}
            className="w-10 h-10 object-cover rounded-sm shrink-0"
          />
          <div>
            <p className="font-wide font-extrabold text-sm tracking-[0.12em] text-[#141821]">
              {SHOP.fullTitle}
            </p>
            <p className="text-xs text-[#433A2D] tracking-[0.06em]">
              EST. {SHOP.since} · ESCOLTA, MANILA
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-xs md:text-sm text-[#2B2F38]">
          <span>{SHOP.address}</span>
          <span className="hidden sm:inline text-[#141821]/25">·</span>
          <span>{SHOP.hours}</span>
          <span className="hidden sm:inline text-[#141821]/25">·</span>
          <span>{SHOP.phone}</span>
        </div>

        <button
          type="button"
          onClick={() => onGoTop?.()}
          className="self-start md:self-auto font-wide font-bold text-xs tracking-[0.1em] border border-[#141821]/25 hover:bg-[#141821] hover:text-[#F1EEE8] px-5 py-3 transition-colors cursor-pointer"
        >
          BACK TO STREET ↑
        </button>
      </div>
    </footer>
  );
}
