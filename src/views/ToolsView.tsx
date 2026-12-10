import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeftRight,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  getDayInfo,
  getLeapMonthOfLunarYear,
  getTodaySolar,
  getYearSolarTerms,
  lunarToSolar,
} from '../core/lunar/calendar';
import {
  AUSPICIOUS_PURPOSES,
  findBestAuspiciousDays,
  getUserBirthProfile,
  type AuspiciousPurpose,
} from '../core/lunar/auspiciousFinder';
import { PRAYER_TEMPLATES } from '../core/prayers/prayers';
import { useApp } from '../context/AppContext';
import { MoonPhaseIcon } from '../components/MoonPhaseIcon';
import { ScoreRing } from '../components/ScoreRing';

type ToolSubTab = 'finder' | 'prayers' | 'converter' | 'tiet_khi';

const SEASON_DOT: Record<'Xuân' | 'Hạ' | 'Thu' | 'Đông', string> = {
  Xuân: 'bg-emerald-500',
  Hạ: 'bg-rose-500',
  Thu: 'bg-amber-500',
  Đông: 'bg-sky-500',
};

export const ToolsView: React.FC = () => {
  const { jumpToDate, openAddEventModal, openPrayerModal, selectedDate } = useApp();
  const today = useMemo(() => getTodaySolar(), []);
  const [subTab, setSubTab] = useState<ToolSubTab>('finder');

  // --- Smart Auspicious Date Finder state (v2.0) ---
  const [purpose, setPurpose] = useState<AuspiciousPurpose>('khai_truong');
  const [birthYearStr, setBirthYearStr] = useState<string>('');
  const [rangeMode, setRangeMode] = useState<'30d' | '60d' | 'month'>('30d');
  const [finderMonth, setFinderMonth] = useState(today.month);
  const [finderYear, setFinderYear] = useState(today.year);
  const [weekendsOnly, setWeekendsOnly] = useState(false);
  const [excludeTabooDays, setExcludeTabooDays] = useState(true);

  // --- Converter state ---
  const [direction, setDirection] = useState<'solar-to-lunar' | 'lunar-to-solar'>('solar-to-lunar');
  const [convDay, setConvDay] = useState(today.day);
  const [convMonth, setConvMonth] = useState(today.month);
  const [convYear, setConvYear] = useState(today.year);
  const [convLeap, setConvLeap] = useState(false);

  // --- Tiết Khí year ---
  const [tkYear, setTkYear] = useState(today.year);

  // Parsed birth year
  const parsedBirthYear = useMemo(() => {
    const n = Number(birthYearStr.trim());
    return Number.isInteger(n) && n >= 1920 && n <= 2030 ? n : undefined;
  }, [birthYearStr]);

  const birthProfile = useMemo(
    () => (parsedBirthYear ? getUserBirthProfile(parsedBirthYear) : null),
    [parsedBirthYear]
  );

  // Ranked auspicious days
  const rankedDays = useMemo(() => {
    const fromSolar =
      rangeMode === 'month' ? { day: 1, month: finderMonth, year: finderYear } : today;
    const daysCount =
      rangeMode === 'month'
        ? new Date(finderYear, finderMonth, 0).getDate()
        : rangeMode === '60d'
          ? 60
          : 30;
    return findBestAuspiciousDays({
      purpose,
      fromSolar,
      daysCount,
      birthYear: parsedBirthYear,
      weekendsOnly,
      excludeTabooDays,
      limit: 10,
    });
  }, [purpose, rangeMode, finderMonth, finderYear, today, parsedBirthYear, weekendsOnly, excludeTabooDays]);

  const activePurposeMeta = useMemo(
    () => AUSPICIOUS_PURPOSES.find((p) => p.id === purpose) ?? AUSPICIOUS_PURPOSES[0],
    [purpose]
  );

  const selectedDayInfo = useMemo(
    () => getDayInfo(selectedDate.day, selectedDate.month, selectedDate.year, today),
    [selectedDate, today]
  );

  const convertedDayInfo = useMemo(() => {
    if (direction === 'solar-to-lunar') {
      const maxD = new Date(convYear, convMonth, 0).getDate();
      return getDayInfo(Math.min(convDay, maxD), convMonth, convYear, today);
    } else {
      const solar = lunarToSolar(Math.min(convDay, 30), convMonth, convYear, convLeap, 7, false);
      if (!solar) return null;
      return getDayInfo(solar.day, solar.month, solar.year, today);
    }
  }, [direction, convDay, convMonth, convYear, convLeap, today]);

  const leapMonthForConvYear = useMemo(
    () => (direction === 'lunar-to-solar' ? getLeapMonthOfLunarYear(convYear) : null),
    [direction, convYear]
  );

  const solarTermsList = useMemo(() => getYearSolarTerms(tkYear), [tkYear]);
  const todayJd = useMemo(() => getDayInfo(today.day, today.month, today.year, today).jd, [today]);

  return (
    <div className="animate-view mx-auto max-w-3xl space-y-5">
      {/* Header */}
      <div className="px-1">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[26px]">
          Tra cứu &amp; Phong thủy
        </h1>
        <p className="mt-0.5 text-xs text-[var(--ink-2)]">
          Tìm ngày tốt theo tuổi, Sổ Văn Khấn tự điền, Đổi ngày &amp; 24 Tiết khí
        </p>
      </div>

      {/* 4-Tab Apple Segmented Control (fits cleanly on all screens without horizontal scroll) */}
      <div className="ios-segment grid grid-cols-4 gap-1 rounded-2xl p-1">
        {[
          { id: 'finder' as const, label: 'Ngày tốt' },
          { id: 'prayers' as const, label: 'Văn khấn' },
          { id: 'converter' as const, label: 'Đổi ngày' },
          { id: 'tiet_khi' as const, label: 'Tiết khí' },
        ].map((item) => {
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`rounded-xl px-2 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                  : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: TÌM NGÀY TỐT THÔNG MINH (v2.0) */}
      {subTab === 'finder' && (
        <div className="space-y-4">
          <div className="ios-card space-y-4 rounded-3xl p-5">
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                1. Chọn việc cần xem ngày
              </div>
              <div className="flex flex-wrap gap-1.5">
                {AUSPICIOUS_PURPOSES.map((p) => {
                  const active = p.id === purpose;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPurpose(p.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-[var(--accent)] text-white shadow-xs'
                          : 'bg-[var(--surface-muted)] text-[var(--ink-2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {p.shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[var(--ink-3)]">{activePurposeMeta.description}</p>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-[var(--hairline)] pt-4 sm:grid-cols-2">
              {/* Birth year */}
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                  2. Năm sinh gia chủ (tuỳ chọn)
                </label>
                <input
                  type="number"
                  min={1920}
                  max={2030}
                  value={birthYearStr}
                  onChange={(e) => setBirthYearStr(e.target.value)}
                  placeholder="VD: 1990 (lọc ngày xung tuổi)"
                  className="w-full rounded-2xl bg-[var(--surface-muted)] px-3.5 py-2.5 text-sm font-medium tabular-nums text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none focus:ring-2 focus:ring-[var(--accent)]/25"
                />
                {birthProfile && (
                  <div className="mt-1.5 text-xs font-medium text-[var(--jade)]">
                    Tuổi {birthProfile.canChi} · Mệnh {birthProfile.napAm.name} ({birthProfile.napAm.element})
                  </div>
                )}
              </div>

              {/* Timeframe */}
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                  3. Khoảng thời gian
                </label>
                <div className="ios-segment grid grid-cols-3 rounded-2xl p-1 text-xs font-semibold">
                  {[
                    { id: '30d' as const, label: '30 ngày' },
                    { id: '60d' as const, label: '60 ngày' },
                    { id: 'month' as const, label: 'Theo tháng' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRangeMode(opt.id)}
                      className={`rounded-xl py-1.5 transition ${
                        rangeMode === opt.id
                          ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                          : 'text-[var(--ink-2)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {rangeMode === 'month' && (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <select
                      value={finderMonth}
                      onChange={(e) => setFinderMonth(Number(e.target.value))}
                      className="rounded-xl bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] outline-none"
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                        <option key={m} value={m}>
                          Tháng {m}
                        </option>
                      ))}
                    </select>
                    <select
                      value={finderYear}
                      onChange={(e) => setFinderYear(Number(e.target.value))}
                      className="rounded-xl bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] outline-none"
                    >
                      {Array.from({ length: 10 }, (_, i) => today.year + i).map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Filter toggles */}
            <div className="flex flex-wrap items-center gap-4 border-t border-[var(--hairline)] pt-3.5 text-xs text-[var(--ink-2)]">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={excludeTabooDays}
                  onChange={(e) => setExcludeTabooDays(e.target.checked)}
                  className="h-4 w-4 rounded accent-[var(--accent)]"
                />
                <span>Loại ngày xấu (Tam Nương, Nguyệt Kỵ, Sát Chủ, Xung tuổi)</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={weekendsOnly}
                  onChange={(e) => setWeekendsOnly(e.target.checked)}
                  className="h-4 w-4 rounded accent-[var(--accent)]"
                />
                <span>Chỉ Thứ 7 &amp; Chủ Nhật</span>
              </label>
            </div>
          </div>

          {/* Ranked Results */}
          {rankedDays.length === 0 ? (
            <div className="ios-card rounded-3xl p-8 text-center text-xs text-[var(--ink-2)]">
              Không tìm thấy ngày phù hợp trong khoảng này. Hãy mở rộng sang 60 ngày hoặc tắt bộ lọc cuối tuần.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1 text-xs text-[var(--ink-2)]">
                <span>
                  Top <strong className="text-[var(--ink)]">{rankedDays.length} ngày đẹp nhất</strong> cho việc{' '}
                  <strong className="text-[var(--ink)]">{activePurposeMeta.shortLabel}</strong>
                </span>
                <span className="text-[11px] text-[var(--ink-3)]">Xếp hạng theo điểm</span>
              </div>

              {rankedDays.map((item, idx) => {
                const { dayInfo, score, rating, positives, cautions, recommendedHours } = item;

                return (
                  <div key={dayInfo.jd} className="ios-card rounded-3xl p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        {/* v3.0 Animated SVG Score Ring */}
                        <ScoreRing score={score} rating={rating} size={58} />

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            {idx === 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--jade)] px-2 py-0.5 text-[10px] font-semibold text-white dark:text-stone-950">
                                <Sparkles className="h-2.5 w-2.5" />
                                Đẹp nhất
                              </span>
                            )}
                            <span className="text-sm font-semibold text-[var(--ink)]">
                              {dayInfo.dayOfWeekLabel}, {dayInfo.solar.day}/{dayInfo.solar.month}/
                              {dayInfo.solar.year}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs text-[var(--ink-2)]">
                            Âm lịch: <strong>{dayInfo.lunar.day}/{dayInfo.lunar.month}{dayInfo.lunar.leap ? 'N' : ''}</strong> ·
                            Ngày {dayInfo.dayCanChi.label} ({dayInfo.dayNapAm.name})
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openAddEventModal(dayInfo.solar)}
                          title="Lưu lịch cho ngày này"
                          className="rounded-full bg-[var(--surface-muted)] p-2 text-[var(--ink-2)] transition hover:text-[var(--accent)]"
                        >
                          <CalendarPlus className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => jumpToDate(dayInfo.solar, 'today')}
                          title="Xem chi tiết ngày"
                          className="rounded-full bg-[var(--surface-muted)] p-2 text-[var(--ink-2)] transition hover:text-[var(--ink)]"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Transparent Criteria Reasons */}
                    <div className="mt-3.5 space-y-1.5 border-t border-[var(--hairline)] pt-3 text-xs">
                      {positives.map((text, i) => (
                        <div key={i} className="flex items-start gap-2 text-[var(--ink-2)]">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--jade)]" />
                          <span>{text}</span>
                        </div>
                      ))}
                      {cautions.map((text, i) => (
                        <div key={i} className="flex items-start gap-2 text-[var(--ink-2)]">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gold)]" />
                          <span>{text}</span>
                        </div>
                      ))}
                    </div>

                    {/* Recommended Hours */}
                    {recommendedHours.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--hairline)] pt-3 text-[11px]">
                        <span className="inline-flex items-center gap-1 font-medium text-[var(--ink-3)]">
                          <Clock className="h-3 w-3" />
                          Giờ đẹp:
                        </span>
                        {recommendedHours.map((h) => (
                          <span
                            key={h.chiIndex}
                            className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 font-medium tabular-nums text-[var(--ink)]"
                          >
                            {h.name.replace('Giờ ', '')} ({h.range.replace(':00', 'h').replace(':00', 'h').replace(' - ', '–')})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: SỔ VĂN KHẤN CỔ TRUYỀN (v2.0) */}
      {subTab === 'prayers' && (
        <div className="space-y-4">
          <div className="ios-card rounded-3xl p-5">
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold)]" />
              <div>
                <h2 className="text-sm font-semibold text-[var(--ink)]">
                  Sổ Văn Khấn Cổ Truyền Tự Điền Thông Tin
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
                  Tất cả bài văn khấn tự động điền ngày Âm lịch, Can Chi (đang lấy theo ngày{' '}
                  <strong className="text-[var(--ink)]">
                    {selectedDayInfo.lunar.day}/{selectedDayInfo.lunar.month} ÂL · Năm{' '}
                    {selectedDayInfo.yearCanChi.label}
                  </strong>
                  ) cùng tên tín chủ &amp; địa chỉ của bạn. Hỗ trợ phóng to chữ dễ đọc khi đứng trước bàn thờ.
                </p>
              </div>
            </div>
          </div>

          <div className="ios-card divide-y divide-[var(--hairline)] overflow-hidden rounded-3xl">
            {PRAYER_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() =>
                  openPrayerModal({
                    templateId: tpl.id,
                    dayInfo: selectedDayInfo,
                  })
                }
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[var(--surface-muted)]/60"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--ink)]">{tpl.title}</div>
                  <div className="mt-0.5 text-xs text-[var(--ink-3)]">{tpl.occasion}</div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--gold-soft)] px-3 py-1 text-xs font-semibold text-[var(--gold)]">
                  Đọc
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: ĐỔI NGÀY */}
      {subTab === 'converter' && (
        <div className="space-y-4">
          <div className="ios-card rounded-3xl p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-[var(--ink)]">
                  {direction === 'solar-to-lunar'
                    ? 'Dương lịch → Âm lịch'
                    : 'Âm lịch → Dương lịch'}
                </div>
                <div className="text-xs text-[var(--ink-3)]">Chọn ngày cần quy đổi bên dưới</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDirection((d) =>
                    d === 'solar-to-lunar' ? 'lunar-to-solar' : 'solar-to-lunar'
                  );
                  setConvLeap(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-muted)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:opacity-80 active:scale-95"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--accent)]" />
                Đảo chiều
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--ink-3)]">
                  Ngày {direction === 'lunar-to-solar' ? 'ÂL' : 'DL'}
                </label>
                <select
                  value={convDay}
                  onChange={(e) => setConvDay(Number(e.target.value))}
                  className="w-full rounded-2xl bg-[var(--surface-muted)] px-3 py-2.5 text-sm font-semibold text-[var(--ink)] outline-none"
                >
                  {Array.from(
                    { length: direction === 'lunar-to-solar' ? 30 : 31 },
                    (_, i) => i + 1
                  ).map((d) => (
                    <option key={d} value={d}>
                      Ngày {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--ink-3)]">
                  Tháng
                </label>
                <select
                  value={convMonth}
                  onChange={(e) => setConvMonth(Number(e.target.value))}
                  className="w-full rounded-2xl bg-[var(--surface-muted)] px-3 py-2.5 text-sm font-semibold text-[var(--ink)] outline-none"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      Tháng {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--ink-3)]">
                  Năm
                </label>
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={convYear}
                  onChange={(e) =>
                    setConvYear(
                      Math.max(1900, Math.min(2100, Number(e.target.value) || today.year))
                    )
                  }
                  className="w-full rounded-2xl bg-[var(--surface-muted)] px-3 py-2.5 text-sm font-semibold tabular-nums text-[var(--ink)] outline-none"
                />
              </div>
            </div>

            {direction === 'lunar-to-solar' && leapMonthForConvYear === convMonth && (
              <label className="mt-3.5 flex cursor-pointer items-center gap-2 text-xs text-[var(--gold)]">
                <input
                  type="checkbox"
                  checked={convLeap}
                  onChange={(e) => setConvLeap(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>
                  Năm {convYear} có tháng {convMonth} nhuận — chọn để đổi ngày tháng nhuận
                </span>
              </label>
            )}
          </div>

          {convertedDayInfo ? (
            <div className="ios-card overflow-hidden rounded-3xl">
              <div className="hero-glow p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                      Dương lịch
                    </div>
                    <div className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink)]">
                      {convertedDayInfo.solar.day}/{convertedDayInfo.solar.month}/
                      {convertedDayInfo.solar.year}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--ink-2)]">
                      {convertedDayInfo.dayOfWeekLabel} · Tiết {convertedDayInfo.solarTerm.name}
                    </div>
                  </div>

                  <div className="flex items-start gap-3 border-t border-[var(--hairline)] pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                    <MoonPhaseIcon
                      lunarDay={convertedDayInfo.lunar.day}
                      monthLength={convertedDayInfo.lunar.monthLength}
                      size={32}
                    />
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-3)]">
                        Âm lịch Việt Nam
                      </div>
                      <div className="mt-1 text-xl font-semibold tracking-tight text-[var(--accent)]">
                        {convertedDayInfo.lunar.day}/{convertedDayInfo.lunar.month}
                        {convertedDayInfo.lunar.leap ? ' (Nhuận)' : ''}/{convertedDayInfo.lunar.year}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--ink-2)]">
                        Năm {convertedDayInfo.yearCanChi.label} · Ngày{' '}
                        {convertedDayInfo.dayCanChi.label}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] px-5 py-3.5 text-xs">
                <div className="flex items-center gap-3 text-[var(--ink-2)]">
                  <span
                    className={`font-semibold ${
                      convertedDayInfo.isHoangDao ? 'text-[var(--jade)]' : 'text-[var(--ink-2)]'
                    }`}
                  >
                    {convertedDayInfo.isHoangDao ? '● Hoàng Đạo' : '● Hắc Đạo'} (
                    {convertedDayInfo.thanSat.name})
                  </span>
                  <span>·</span>
                  <span>{convertedDayInfo.truc.name}</span>
                </div>

                <button
                  type="button"
                  onClick={() => jumpToDate(convertedDayInfo.solar, 'today')}
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:opacity-75"
                >
                  Mở chi tiết
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="ios-card rounded-3xl p-6 text-center text-xs text-[var(--accent)]">
              Tháng {convMonth} âm lịch năm {convYear} không có ngày {convDay}
              {convLeap ? ' nhuận' : ''}.
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 4: 24 TIẾT KHÍ */}
      {subTab === 'tiet_khi' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 px-1">
            <div className="text-xs text-[var(--ink-2)]">
              Chu kỳ 24 Tiết Khí năm <strong className="text-[var(--ink)]">{tkYear}</strong>
            </div>
            <select
              value={tkYear}
              onChange={(e) => setTkYear(Number(e.target.value))}
              className="rounded-full bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink)] ring-1 ring-[var(--hairline)] outline-none"
            >
              {Array.from({ length: 21 }, (_, i) => today.year - 5 + i).map((y) => (
                <option key={y} value={y}>
                  Năm {y}
                </option>
              ))}
            </select>
          </div>

          <div className="ios-card divide-y divide-[var(--hairline)] overflow-hidden rounded-3xl">
            {solarTermsList.map((entry, idx) => {
              const isNext =
                tkYear === today.year &&
                entry.jd >= todayJd &&
                (idx === 0 || solarTermsList[idx - 1].jd < todayJd);

              return (
                <button
                  key={`${entry.term.name}-${entry.jd}`}
                  type="button"
                  onClick={() => jumpToDate(entry.solar, 'today')}
                  className={`flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition hover:bg-[var(--surface-muted)]/70 ${
                    isNext ? 'bg-[var(--accent-soft)]/45' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${SEASON_DOT[entry.term.season]}`}
                      />
                      <span className="text-[15px] font-semibold text-[var(--ink)]">
                        {entry.term.name}
                      </span>
                      <span className="text-xs font-medium text-[var(--ink-2)]">
                        Mùa {entry.term.season} · {entry.term.longitude}°
                      </span>
                      {isNext && (
                        <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                          Tiết sắp tới
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
                      {entry.term.description}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="text-[13px] font-semibold tabular-nums text-[var(--ink)]">
                      {entry.solar.day}/{entry.solar.month} DL
                    </div>
                    <div className="mt-0.5 text-xs font-medium tabular-nums text-[var(--ink-2)]">
                      {entry.lunar.day}/{entry.lunar.month}
                      {entry.lunar.leap ? 'N' : ''} ÂL
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
