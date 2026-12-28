import { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, Clock, X } from 'lucide-react';
import { MEDIA } from '../config/media';
import { SHOP, TIERS, TIME_SLOTS, formatPHP } from '../data/shopData';

function getTomorrowDateString() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseMinutes(duration) {
  if (typeof duration === 'number') return duration;
  const parsed = parseInt(String(duration), 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatDurationLabel(duration) {
  if (typeof duration === 'number') return `${duration} min`;
  return String(duration);
}

function makeRefCode() {
  return `BDM-${Math.floor(1000 + Math.random() * 9000)}`;
}

function resolveInitialSelection(initialTierId, initialServiceIds) {
  const tier = TIERS.find((t) => t.id === initialTierId) || TIERS[0];
  const validIds = (initialServiceIds || []).filter((id) =>
    tier.services.some((s) => s.id === id)
  );
  return {
    tierId: tier.id,
    serviceIds: validIds.length ? validIds : [tier.services[0].id],
  };
}

function BookingDrawerBody({
  initialTierId,
  initialServiceIds,
  initialNote,
  onClose,
}) {
  const initial = resolveInitialSelection(initialTierId, initialServiceIds);
  const [tierId, setTierId] = useState(initial.tierId);
  const [serviceIds, setServiceIds] = useState(initial.serviceIds);
  const [date, setDate] = useState(getTomorrowDateString);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1] || TIME_SLOTS[0]);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [styleNote, setStyleNote] = useState(() => initialNote || '');
  const [confirmation, setConfirmation] = useState(null);

  const activeTier = useMemo(
    () => TIERS.find((t) => t.id === tierId) || TIERS[0],
    [tierId]
  );

  const selectedServices = useMemo(
    () => activeTier.services.filter((s) => serviceIds.includes(s.id)),
    [activeTier, serviceIds]
  );

  const totalPrice = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price, 0),
    [selectedServices]
  );

  const totalMinutes = useMemo(
    () => selectedServices.reduce((sum, s) => sum + parseMinutes(s.duration), 0),
    [selectedServices]
  );

  const handleSelectTier = (nextTierId) => {
    if (nextTierId === tierId) return;
    const prevTier = activeTier;
    const nextTier = TIERS.find((t) => t.id === nextTierId) || TIERS[0];

    // Preserve chosen service positions across tiers
    const selectedIndices = prevTier.services
      .map((s, idx) => (serviceIds.includes(s.id) ? idx : -1))
      .filter((idx) => idx >= 0);

    const mappedIds = selectedIndices
      .map((idx) => nextTier.services[idx]?.id)
      .filter(Boolean);

    setTierId(nextTier.id);
    setServiceIds(mappedIds.length ? mappedIds : [nextTier.services[0].id]);
  };

  const toggleService = (id) => {
    setServiceIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim() || !selectedServices.length) {
      return;
    }

    setConfirmation({
      refCode: makeRefCode(),
      tierName: activeTier.name,
      services: selectedServices,
      date,
      timeSlot,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      styleNote: styleNote.trim(),
      totalPrice,
      totalMinutes,
    });
  };

  const handleBookAnother = () => {
    setConfirmation(null);
    setGuestName('');
    setGuestPhone('');
    setStyleNote('');
  };

  return confirmation ? (
          <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col items-center">
            <div className="w-full max-w-[340px] drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]">
              <div className="bg-[#F7F4ED] text-[#141821] font-mono-receipt text-[13px] px-6 pt-7 pb-9 receipt-serrated">
                <p className="font-bold uppercase tracking-[0.08em] text-center">
                  BARBERYA DE MANILA
                </p>
                <p className="text-[11px] uppercase tracking-[0.12em] text-center text-[#55524a]">
                  GUPITAN · BOOKING SLIP
                </p>

                <div className="my-3.5 border-b border-dashed border-[#9a958a]" />

                <div className="space-y-1.5 text-[12px]">
                  <div className="flex justify-between">
                    <span className="text-[#55524a]">REF NO.</span>
                    <span className="font-bold">{confirmation.refCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55524a]">GUEST</span>
                    <span className="font-medium text-right">
                      {confirmation.guestName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55524a]">MOBILE</span>
                    <span>{confirmation.guestPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55524a]">DATE</span>
                    <span>{confirmation.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55524a]">TIME</span>
                    <span>{confirmation.timeSlot}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#55524a]">BARBER</span>
                    <span className="font-medium">{confirmation.tierName}</span>
                  </div>
                </div>

                <div className="my-3.5 border-b border-dashed border-[#9a958a]" />

                <div className="space-y-1">
                  {confirmation.services.map((svc) => (
                    <div
                      key={svc.id}
                      className="flex justify-between gap-2 text-[12px]"
                    >
                      <span>{svc.name}</span>
                      <span className="tabular-nums">
                        {formatPHP(svc.price)}
                      </span>
                    </div>
                  ))}
                </div>

                {confirmation.styleNote && (
                  <>
                    <div className="my-3 border-b border-dashed border-[#9a958a]" />
                    <p className="text-[11px] text-[#55524a]">
                      NOTE: {confirmation.styleNote}
                    </p>
                  </>
                )}

                <div className="my-3.5 border-b border-dashed border-[#9a958a]" />

                <div className="flex justify-between font-bold text-[14px]">
                  <span>TOTAL ({confirmation.totalMinutes} MIN)</span>
                  <span className="tabular-nums">
                    {formatPHP(confirmation.totalPrice)}
                  </span>
                </div>

                <p className="mt-4 text-center text-[10px] leading-relaxed text-[#55524a]">
                  {SHOP.address}
                  <br />
                  {SHOP.hours}
                </p>
              </div>
            </div>

            <div className="mt-8 w-full max-w-[340px] flex gap-3">
              <button
                type="button"
                onClick={() => onClose?.()}
                className="flex-1 bg-[#B8893A] hover:bg-[#D2A65A] text-[#141821] font-wide font-extrabold text-xs tracking-[0.08em] py-3.5 transition-colors cursor-pointer"
              >
                DONE
              </button>
              <button
                type="button"
                onClick={handleBookAnother}
                className="flex-1 border border-[#F1EEE8]/30 hover:border-[#D2A65A] text-[#F1EEE8] font-wide font-bold text-xs tracking-[0.08em] py-3.5 transition-colors cursor-pointer"
              >
                BOOK ANOTHER
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex-1 flex flex-col min-h-0"
          >
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* Barber Tier Selector */}
              <div>
                <label className="block font-wide font-bold text-[11px] tracking-[0.14em] text-[#D2A65A] mb-2.5">
                  BARBER TIER
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TIERS.map((t) => {
                    const active = t.id === tierId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleSelectTier(t.id)}
                        className={`px-2.5 py-2.5 text-center border text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#D2A65A] bg-[#B8893A]/20 text-[#F1EEE8]'
                            : 'border-[#F1EEE8]/15 bg-[#F1EEE8]/[0.03] text-[#F1EEE8]/70 hover:border-[#F1EEE8]/35'
                        }`}
                      >
                        {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Services Checklist */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="font-wide font-bold text-[11px] tracking-[0.14em] text-[#D2A65A]">
                    SERVICES
                  </label>
                  <span className="text-[11px] text-[#F1EEE8]/55">
                    Select 1 or more
                  </span>
                </div>

                <div className="space-y-2">
                  {activeTier.services.map((svc) => {
                    const checked = serviceIds.includes(svc.id);
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => toggleService(svc.id)}
                        aria-pressed={checked}
                        className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 border text-left transition-colors cursor-pointer ${
                          checked
                            ? 'border-[#D2A65A]/70 bg-[#B8893A]/12 text-[#F1EEE8]'
                            : 'border-[#F1EEE8]/12 bg-[#F1EEE8]/[0.02] text-[#F1EEE8]/70 hover:border-[#F1EEE8]/30'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-4 h-4 rounded-[3px] flex items-center justify-center shrink-0 border ${
                              checked
                                ? 'bg-[#B8893A] border-[#B8893A] text-[#141821]'
                                : 'border-[#F1EEE8]/35'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              {svc.name}
                            </p>
                            <p className="text-[11px] text-[#F1EEE8]/55">
                              {formatDurationLabel(svc.duration)}
                            </p>
                          </div>
                        </div>

                        <span className="font-mono-receipt text-sm tabular-nums shrink-0">
                          {formatPHP(svc.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date & Time */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="flex items-center gap-1.5 font-wide font-bold text-[11px] tracking-[0.14em] text-[#D2A65A] mb-2"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    DATE
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#171d2a] border border-[#F1EEE8]/15 focus:border-[#D2A65A] focus:outline-none px-3.5 py-2.5 text-sm text-[#F1EEE8] [color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 font-wide font-bold text-[11px] tracking-[0.14em] text-[#D2A65A] mb-2">
                    <Clock className="w-3.5 h-3.5" />
                    TIME SLOT
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TIME_SLOTS.map((slot) => {
                      const active = slot === timeSlot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeSlot(slot)}
                          className={`py-2 px-1 text-[11px] font-mono-receipt border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#D2A65A] bg-[#B8893A] text-[#141821] font-bold'
                              : 'border-[#F1EEE8]/15 text-[#F1EEE8]/80 hover:border-[#F1EEE8]/40'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Guest Details */}
              <div className="space-y-3.5">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block font-wide font-bold text-[11px] tracking-[0.14em] text-[#D2A65A] mb-1.5"
                  >
                    GUEST NAME *
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    required
                    placeholder="Juan dela Cruz"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full bg-[#171d2a] border border-[#F1EEE8]/15 focus:border-[#D2A65A] focus:outline-none px-3.5 py-2.5 text-sm text-[#F1EEE8] placeholder:text-[#F1EEE8]/35"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block font-wide font-bold text-[11px] tracking-[0.14em] text-[#D2A65A] mb-1.5"
                  >
                    MOBILE NUMBER *
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    required
                    placeholder="+63 917 123 4567"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full bg-[#171d2a] border border-[#F1EEE8]/15 focus:border-[#D2A65A] focus:outline-none px-3.5 py-2.5 text-sm text-[#F1EEE8] placeholder:text-[#F1EEE8]/35"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-note"
                    className="block font-wide font-bold text-[11px] tracking-[0.14em] text-[#D2A65A] mb-1.5"
                  >
                    STYLE NOTE (OPTIONAL)
                  </label>
                  <textarea
                    id="booking-note"
                    rows={2}
                    placeholder="Preferred fade height, razor finish, or reference cut..."
                    value={styleNote}
                    onChange={(e) => setStyleNote(e.target.value)}
                    className="w-full bg-[#171d2a] border border-[#F1EEE8]/15 focus:border-[#D2A65A] focus:outline-none px-3.5 py-2.5 text-sm text-[#F1EEE8] placeholder:text-[#F1EEE8]/35 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Sticky Summary Footer */}
            <div className="shrink-0 border-t border-[#F1EEE8]/12 bg-[#0b0f17] px-6 py-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#F1EEE8]/70">
                  {selectedServices.length}{' '}
                  {selectedServices.length === 1 ? 'service' : 'services'} ·{' '}
                  {totalMinutes} min
                </span>
                <span className="font-mono-receipt font-medium text-lg text-[#D2A65A] tabular-nums">
                  {formatPHP(totalPrice)}
                </span>
              </div>

              <button
                type="submit"
                className="w-full bg-[#B8893A] hover:bg-[#D2A65A] text-[#141821] font-wide font-extrabold text-xs md:text-sm tracking-[0.08em] py-4 transition-colors cursor-pointer"
              >
                CONFIRM APPOINTMENT
              </button>
            </div>
          </form>
  );
}

export default function BookingDrawer({
  open,
  initialTierId,
  initialServiceIds,
  initialNote,
  onClose,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const bodyKey = open
    ? `open:${initialTierId || ''}:${(initialServiceIds || []).join(',')}:${initialNote || ''}`
    : 'closed';

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        onClick={() => onClose?.()}
        className="absolute inset-0 bg-black/65 backdrop-blur-xs"
      />

      {/* Slide-over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Book your chair"
        className={`relative w-full max-w-[460px] ml-auto h-full bg-[#0F141E] text-[#F1EEE8] border-l border-[#D2A65A]/20 flex flex-col transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-5 border-b border-[#F1EEE8]/10 shrink-0">
          <div className="flex items-center gap-3">
            <img
              src={MEDIA.logo}
              alt={SHOP.name}
              className="w-9 h-9 object-cover rounded-sm border border-[#D2A65A]/30"
            />
            <div>
              <h2 className="font-wide font-extrabold text-base md:text-lg tracking-[0.1em] text-[#F1EEE8]">
                BOOK YOUR CHAIR
              </h2>
              <p className="text-[11px] text-[#D2A65A] tracking-[0.06em]">
                {SHOP.address}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close booking drawer"
            className="p-2 text-[#F1EEE8]/75 hover:text-[#D2A65A] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <BookingDrawerBody
          key={bodyKey}
          initialTierId={initialTierId}
          initialServiceIds={initialServiceIds}
          initialNote={initialNote}
          onClose={onClose}
        />
      </aside>
    </div>
  );
}
