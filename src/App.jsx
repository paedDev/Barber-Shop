import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenisGsap } from './hooks/useLenisGsap';
import Navbar from './components/Navbar';
import MenuOverlay from './components/MenuOverlay';
import HeroWalkIn from './components/HeroWalkIn';
import StorySection from './components/StorySection';
import ServicesSection from './components/ServicesSection';
import PricesSection from './components/PricesSection';
import Footer from './components/Footer';
import BookingDrawer from './components/BookingDrawer';

gsap.registerPlugin(ScrollTrigger);

const INITIAL_BOOKING = {
  open: false,
  tierId: null,
  serviceIds: null,
  note: '',
};

export default function App() {
  const { scrollToTarget, pause, resume } = useLenisGsap();
  const sheetRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingState, setBookingState] = useState(INITIAL_BOOKING);
  const [navLight, setNavLight] = useState(false);
  const [markOpacity, setMarkOpacity] = useState(0);

  useEffect(() => {
    if (menuOpen || bookingState.open) {
      pause();
    } else {
      resume();
    }
  }, [menuOpen, bookingState.open, pause, resume]);

  useEffect(() => {
    const sheetEl = sheetRef.current;
    if (!sheetEl) return;

    const st = ScrollTrigger.create({
      trigger: sheetEl,
      start: 'top 44px',
      onEnter: () => setNavLight(true),
      onLeaveBack: () => setNavLight(false),
    });

    return () => st.kill();
  }, []);

  const handleScrollMetrics = useCallback(({ markOpacity: nextOpacity }) => {
    setMarkOpacity((prev) => (prev === nextOpacity ? prev : nextOpacity));
  }, []);

  const openBooking = useCallback((options) => {
    const isPlainOpts = options && typeof options === 'object' && !('nativeEvent' in options);
    setMenuOpen(false);
    setBookingState({
      open: true,
      tierId: isPlainOpts && typeof options.tierId === 'string' ? options.tierId : null,
      serviceIds: isPlainOpts && Array.isArray(options.serviceIds) ? options.serviceIds : null,
      note: isPlainOpts && typeof options.note === 'string' ? options.note : '',
    });
  }, []);

  const closeBooking = useCallback(() => {
    setBookingState((prev) => ({ ...prev, open: false }));
  }, []);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const handleGoTop = useCallback(() => {
    setMenuOpen(false);
    scrollToTarget('#top');
  }, [scrollToTarget]);

  const handleSelectCut = useCallback(
    (cutTitle) => {
      openBooking({ note: cutTitle });
    },
    [openBooking]
  );

  return (
    <div className="min-h-screen bg-[#0F141E] text-[#F1EEE8]">
      <Navbar
        menuOpen={menuOpen}
        onToggleMenu={toggleMenu}
        onOpenBooking={openBooking}
        navLight={navLight}
        markOpacity={markOpacity}
        onGoTop={handleGoTop}
      />

      <MenuOverlay
        open={menuOpen}
        onClose={closeMenu}
        onNavigate={scrollToTarget}
      />

      <HeroWalkIn
        onOpenBooking={openBooking}
        onNavigate={scrollToTarget}
        onScrollMetrics={handleScrollMetrics}
      />

      <main
        id="sheet"
        ref={sheetRef}
        className="relative z-20 -mt-[100vh] bg-[#F1EEE8] text-[#141821]"
      >
        <StorySection onOpenBooking={openBooking} />
        <ServicesSection onSelectCut={handleSelectCut} />
        <PricesSection onOpenBooking={openBooking} />
        <Footer onGoTop={handleGoTop} />
      </main>

      <BookingDrawer
        open={bookingState.open}
        initialTierId={bookingState.tierId}
        initialServiceIds={bookingState.serviceIds}
        initialNote={bookingState.note}
        onClose={closeBooking}
      />
    </div>
  );
}
