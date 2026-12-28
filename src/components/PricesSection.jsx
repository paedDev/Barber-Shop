import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TIERS, formatPHP } from '../data/shopData';

gsap.registerPlugin(ScrollTrigger);

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

function TierRegister({ tier, printProgress, isDesktop, onOpenBooking }) {
  const allIds = useMemo(() => tier.services.map((s) => s.id), [tier.services]);
  const [selectedIds, setSelectedIds] = useState(allIds);
  const [hasCustom, setHasCustom] = useState(false);
  const [calc, setCalc] = useState(null);

  const selectedSum = useMemo(
    () =>
      tier.services.reduce(
        (sum, svc) => (selectedIds.includes(svc.id) ? sum + svc.price : sum),
        0
      ),
    [tier.services, selectedIds]
  );

  const pr = isDesktop ? printProgress : 1;

  const printedSum = useMemo(() => {
    if (pr <= 0.14) return 0;
    const count = tier.services.length;
    return tier.services.reduce((sum, svc, idx) => {
      const threshold = 0.16 + ((idx + 0.5) / count) * 0.68;
      return pr >= threshold ? sum + svc.price : sum;
    }, 0);
  }, [pr, tier.services]);

  const lcdValue = useMemo(() => {
    if (calc) {
      return calc.input !== '' ? Number(calc.input) : calc.display;
    }
    return hasCustom ? selectedSum : printedSum;
  }, [calc, hasCustom, selectedSum, printedSum]);

  const toggleService = (serviceId) => {
    setHasCustom(true);
    setCalc(null);
    setSelectedIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleDigit = (digit) => {
    setHasCustom(true);
    setCalc((prev) => {
      if (!prev) {
        return { acc: 0, input: digit, awaitingNext: false, display: Number(digit) };
      }
      const nextInput = prev.awaitingNext
        ? digit
        : (prev.input + digit).slice(0, 6);
      return {
        ...prev,
        input: nextInput,
        awaitingNext: false,
        display: Number(nextInput),
      };
    });
  };

  const handlePlus = () => {
    setHasCustom(true);
    setCalc((prev) => {
      if (!prev) {
        return { acc: selectedSum, input: '', awaitingNext: true, display: selectedSum };
      }
      const nextAcc = prev.acc + (prev.input !== '' ? Number(prev.input) : 0);
      return { acc: nextAcc, input: '', awaitingNext: true, display: nextAcc };
    });
  };

  const handleEquals = () => {
    setHasCustom(true);
    setCalc((prev) => {
      if (!prev) return null;
      const total = prev.acc + (prev.input !== '' ? Number(prev.input) : 0);
      return { acc: total, input: '', awaitingNext: true, display: total };
    });
  };

  const handleClear = () => {
    setCalc(null);
    setSelectedIds(allIds);
    setHasCustom(true);
  };

  const handleBookTier = () => {
    onOpenBooking?.({
      tierId: tier.id,
      serviceIds: selectedIds.length ? selectedIds : allIds,
    });
  };

  const receiptStyle = isDesktop
    ? {
        clipPath: `inset(0 0 ${((1 - pr) * 100).toFixed(2)}% 0)`,
        transform: `translateY(${((1 - pr) * -8).toFixed(2)}px)`,
      }
    : undefined;

  return (
    <div className="w-full flex flex-col items-center">
      {/* Calculator Housing */}
      <div className="calc-housing w-full max-w-[326px] rounded-[14px] p-3.5 relative z-20 shadow-xl">
        {/* Olive-sage LCD Screen */}
        <div
          className="calc-lcd h-10 rounded-[6px] px-3 flex items-center justify-between font-mono-receipt text-lg md:text-[20px] font-medium tracking-tight shadow-inner"
          aria-live="polite"
        >
          <span className="text-[10px] uppercase tracking-[0.08em] opacity-65">
            {calc?.awaitingNext && calc.acc > 0 ? '+' : tier.id.slice(0, 3)}
          </span>
          <span className="tabular-nums">{formatPHP(lcdValue)}</span>
        </div>

        {/* 5-column Tactile Keypad */}
        <div className="mt-2.5 grid grid-cols-5 gap-1.5 font-mono-receipt text-xs font-medium">
          {/* Row 1 */}
          <button
            type="button"
            onClick={() => handleDigit('7')}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center cursor-pointer"
          >
            7
          </button>
          <button
            type="button"
            onClick={() => handleDigit('8')}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center cursor-pointer"
          >
            8
          </button>
          <button
            type="button"
            onClick={() => handleDigit('9')}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center cursor-pointer"
          >
            9
          </button>
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Clear ${tier.name} calculator`}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center font-bold cursor-pointer"
          >
            C
          </button>
          <button
            type="button"
            onClick={handleBookTier}
            style={{
              background: 'linear-gradient(#D2A65A, #B8893A)',
              color: '#141821',
              boxShadow: '0 2px 0 #7a5820',
            }}
            className="calc-key col-start-5 row-start-1 row-span-3 rounded-[5px] flex items-center justify-center font-bold tracking-wider text-[11px] uppercase cursor-pointer"
          >
            TOTAL
          </button>

          {/* Row 2 */}
          <button
            type="button"
            onClick={() => handleDigit('4')}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center cursor-pointer"
          >
            4
          </button>
          <button
            type="button"
            onClick={() => handleDigit('5')}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center cursor-pointer"
          >
            5
          </button>
          <button
            type="button"
            onClick={() => handleDigit('6')}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center cursor-pointer"
          >
            6
          </button>
          <button
            type="button"
            onClick={handlePlus}
            aria-label="Add"
            className="calc-key h-8 rounded-[5px] flex items-center justify-center font-bold cursor-pointer"
          >
            +
          </button>

          {/* Row 3 */}
          <button
            type="button"
            onClick={() => handleDigit('1')}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center cursor-pointer"
          >
            1
          </button>
          <button
            type="button"
            onClick={() => handleDigit('2')}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center cursor-pointer"
          >
            2
          </button>
          <button
            type="button"
            onClick={() => handleDigit('3')}
            className="calc-key h-8 rounded-[5px] flex items-center justify-center cursor-pointer"
          >
            3
          </button>
          <button
            type="button"
            onClick={handleEquals}
            aria-label="Equals"
            className="calc-key h-8 rounded-[5px] flex items-center justify-center font-bold cursor-pointer"
          >
            =
          </button>
        </div>
      </div>

      {/* Thermal Paper Receipt */}
      <div className="paper -mt-3.5 mx-3.5 relative z-10 w-[calc(100%-28px)] max-w-[298px] drop-shadow-[0_12px_20px_rgba(20,24,33,0.12)]">
        <div
          style={receiptStyle}
          className="receipt bg-[#F7F4ED] text-[#20232b] font-mono-receipt text-[13px] px-5 pt-6 pb-8 receipt-serrated will-change-transform"
        >
          <p className="font-bold uppercase tracking-[0.08em] text-center text-[#141821]">
            BARBERYA DE MANILA
          </p>
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-center text-[#55524a]">
            GUPITAN · {tier.shortLabel || tier.name}
          </p>

          <div className="my-3 border-b border-dashed border-[#9a958a]" />

          <div className="space-y-0.5">
            {tier.services.map((svc) => {
              const active = selectedIds.includes(svc.id);
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => toggleService(svc.id)}
                  aria-pressed={active}
                  className={`w-full flex items-center justify-between gap-2 py-1 text-left transition-opacity cursor-pointer ${
                    active ? 'opacity-100' : 'opacity-40'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-block w-2 h-2 rounded-full shrink-0 transition-colors ${
                        active
                          ? 'bg-[#B8893A]'
                          : 'border border-[#757066] bg-transparent'
                      }`}
                    />
                    <span
                      className={`truncate ${active ? '' : 'line-through'}`}
                    >
                      {svc.name}
                    </span>
                  </span>
                  <span className="tabular-nums shrink-0">
                    {formatPHP(svc.price)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="my-3 border-b border-dashed border-[#9a958a]" />

          <div className="flex items-center justify-between font-bold text-[#141821]">
            <span>TOTAL</span>
            <span className="tabular-nums">{formatPHP(selectedSum)}</span>
          </div>

          <p className="mt-3 text-center text-[10px] tracking-[0.04em] text-[#757066]">
            Click items · Press TOTAL to book
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PricesSection({ onOpenBooking }) {
  const trackRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [scrollProgress, setScrollProgress] = useState(0);
  const lastProgressRef = useRef(0);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      setIsDesktop(true);
      const trigger = ScrollTrigger.create({
        trigger: trackRef.current,
        start: 'top 15%',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const next = self.progress;
          if (Math.abs(next - lastProgressRef.current) >= 0.004 || next === 0 || next === 1) {
            lastProgressRef.current = next;
            setScrollProgress(next);
          }
        },
      });

      lastProgressRef.current = trigger.progress;
      setScrollProgress(trigger.progress);

      return () => trigger.kill();
    });

    mm.add('(max-width: 1023px)', () => {
      setIsDesktop(false);
      lastProgressRef.current = 1;
      setScrollProgress(1);
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="pricesTrack"
      ref={trackRef}
      className="relative h-auto py-20 lg:py-0 lg:h-[175vh]"
    >
      <div
        id="prices"
        className="lg:sticky lg:top-0 lg:h-screen flex flex-col justify-start px-6 md:px-11 pt-4 md:pt-8 lg:pt-[110px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-wide font-black text-4xl sm:text-5xl lg:text-[64px] leading-[0.95] text-[#141821]">
            SEE OUR PRICE LIST.
          </h2>
          <button
            type="button"
            onClick={() => onOpenBooking?.()}
            className="bg-[#141821] hover:bg-[#433A2D] text-[#F1EEE8] font-wide font-bold text-xs md:text-sm px-8 py-4 tracking-[0.08em] transition-colors cursor-pointer"
          >
            BOOK NOW
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-8 items-start justify-items-center">
          {TIERS.map((tier) => {
            const pr = isDesktop
              ? clamp((scrollProgress - (tier.scrollOffset || 0)) / 0.76, 0, 1)
              : 1;
            return (
              <TierRegister
                key={tier.id}
                tier={tier}
                printProgress={pr}
                isDesktop={isDesktop}
                onOpenBooking={onOpenBooking}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
