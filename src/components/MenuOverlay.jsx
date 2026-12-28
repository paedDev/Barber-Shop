import { useEffect } from 'react';
import { MEDIA } from '../config/media';
import { SHOP } from '../data/shopData';

const NAV_LINKS = [
  { label: 'STORY', hash: '#story' },
  { label: 'SERVICES', hash: '#services' },
  { label: 'PRICES', hash: '#prices' },
];

export default function MenuOverlay({ open, onClose, onNavigate }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleLinkClick = (e, hash) => {
    e.preventDefault();
    onClose();
    onNavigate(hash);
  };

  return (
    <div
      aria-hidden={!open}
      style={{
        clipPath: open ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
        transition: 'clip-path 700ms cubic-bezier(.22,1,.36,1)',
      }}
      className={`fixed inset-0 z-40 bg-[#0F141E] text-[#F1EEE8] flex flex-col justify-between px-6 md:px-11 pt-28 md:pt-32 pb-8 md:pb-10 ${
        open ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <nav aria-label="Main navigation" className="my-auto flex flex-col items-start gap-2 md:gap-3">
        {NAV_LINKS.map((item, idx) => (
          <a
            key={item.hash}
            href={item.hash}
            tabIndex={open ? 0 : -1}
            onClick={(e) => handleLinkClick(e, item.hash)}
            style={{
              fontSize: 'clamp(3rem, 7vw, 6.2rem)',
              transitionDelay: open ? `${140 + idx * 75}ms` : '0ms',
            }}
            className={`font-wide font-black leading-[0.95] tracking-[-0.02em] hover:text-[#D2A65A] transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
              open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
            }`}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div
        style={{ transitionDelay: open ? '340ms' : '0ms' }}
        className={`pt-6 border-t border-[#F1EEE8]/15 flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8 transition-opacity duration-500 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src={MEDIA.logo}
          alt={SHOP.name}
          className="w-16 h-16 object-cover rounded-sm shrink-0"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-8 text-xs md:text-sm text-[#F1EEE8]/80 flex-1">
          <div>
            <p className="font-wide text-[10px] tracking-[0.14em] text-[#D2A65A] mb-1">LOCATION</p>
            <p>{SHOP.address}</p>
          </div>
          <div>
            <p className="font-wide text-[10px] tracking-[0.14em] text-[#D2A65A] mb-1">HOURS</p>
            <p>{SHOP.hours}</p>
          </div>
          <div>
            <p className="font-wide text-[10px] tracking-[0.14em] text-[#D2A65A] mb-1">TELEPHONE</p>
            <p>{SHOP.phone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
