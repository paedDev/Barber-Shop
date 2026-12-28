import { MEDIA } from '../config/media';
import { SHOP } from '../data/shopData';

export default function Navbar({
  menuOpen,
  onToggleMenu,
  onOpenBooking,
  navLight,
  markOpacity = 0,
  onGoTop,
}) {
  const isLight = navLight && !menuOpen;
  const brandOpacity = menuOpen || navLight ? 1 : markOpacity;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 px-4 sm:px-6 md:px-11 py-5 md:py-6 flex items-center gap-3 sm:gap-6 md:gap-10 transition-colors duration-300 ${
        isLight
          ? 'bg-[#F1EEE8]/90 backdrop-blur-md shadow-[0_1px_0_rgba(20,24,33,0.08)] text-[#141821]'
          : 'bg-transparent text-[#F1EEE8]'
      }`}
    >
      <button
        type="button"
        onClick={onToggleMenu}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        className="w-8 h-[22px] relative flex flex-col justify-between shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D2A65A]"
      >
        <span
          className={`block w-full h-[2px] bg-current origin-center transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
            menuOpen ? 'translate-y-[10px] rotate-45' : ''
          }`}
        />
        <span
          className={`block w-full h-[2px] bg-current origin-center transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
            menuOpen ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
          }`}
        />
        <span
          className={`block w-full h-[2px] bg-current origin-center transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
            menuOpen ? '-translate-y-[10px] -rotate-45' : ''
          }`}
        />
      </button>

      <button
        type="button"
        onClick={onOpenBooking}
        className="font-wide font-bold text-xs sm:text-sm md:text-base tracking-[0.06em] whitespace-nowrap hover:text-[#D2A65A] transition-colors shrink-0 cursor-pointer"
      >
        BOOK NOW
      </button>

      <button
        type="button"
        onClick={onGoTop}
        style={{ opacity: brandOpacity }}
        className={`ml-auto min-w-0 shrink flex items-center gap-1.5 sm:gap-2.5 transition-colors duration-300 cursor-pointer ${
          isLight ? 'text-[#141821]' : 'text-[#D2A65A]'
        } ${brandOpacity < 0.05 ? 'pointer-events-none' : 'pointer-events-auto'}`}
      >
        <img
          src={MEDIA.logo}
          alt={SHOP.name}
          className="w-6 h-6 sm:w-7 sm:h-7 object-cover rounded-sm shrink-0"
        />
        <span className="font-wide font-extrabold text-[11px] sm:text-sm md:text-lg tracking-[0.07em] sm:tracking-[0.14em] whitespace-nowrap">
          BARBERYA DE MANILA
        </span>
      </button>
    </header>
  );
}
