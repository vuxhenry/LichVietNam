import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Compass,
  Download,
  Edit3,
  Plus,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Wind,
} from 'lucide-react';
import { type DayInfo } from '../core/lunar/calendar';
import { getEventsForDay } from '../core/events/engine';
import { exportIcsFile } from '../core/events/ics';
import { EVENT_CATEGORIES } from '../core/events/types';
import { useApp } from '../context/AppContext';
import { MoonPhaseIcon, getMoonPhaseLabel } from './MoonPhaseIcon';
import { AuspiciousTimeline } from './AuspiciousTimeline';

interface DayDetailSheetProps {
  dayInfo: DayInfo;
  showSummaryHeader?: boolean;
  onOpenDayView?: () => void;
}

function getSuggestedHolidayPrayerId(dayInfo: DayInfo): string | null {
  if (dayInfo.lunar.month === 12 && dayInfo.lunar.day === 23) return 'ong_tao';
  if (dayInfo.lunar.month === 12 && dayInfo.lunar.day === dayInfo.lunar.monthLength) return 'giao_thua';
  if (dayInfo.lunar.month === 7 && dayInfo.lunar.day === 15) return 'vu_lan';
  if (dayInfo.lunar.day === 1 || dayInfo.lunar.day === 15) return 'mung1_ram';
  return null;
}

export const DayDetailSheet: React.FC<DayDetailSheetProps> = ({
  dayInfo,
  showSummaryHeader = false,
  onOpenDayView,
}) => {
  const {
    events,
    openAddEventModal,
    openEditEventModal,
    deleteEvent,
    toggleEventChecklistItem,
    openPrayerModal,
    openMemorialShareCard,
  } = useApp();

  const [showFengShui, setShowFengShui] = useState(false);

  const dayEvents = useMemo(() => getEventsForDay(events, dayInfo), [events, dayInfo]);
  const hasItems = dayInfo.holidays.length > 0 || dayEvents.length > 0;
  const holidayPrayerId = getSuggestedHolidayPrayerId(dayInfo);

  return (
    <div className="space-y-4">
      {/* Compact Selected-Day Header (used alongside Month View) */}
      {showSummaryHeader && (
        <div className="ios-card rounded-3xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-[var(--ink-2)]">
                {dayInfo.dayOfWeekLabel}, {dayInfo.solar.day} tháng {dayInfo.solar.month},{' '}
                {dayInfo.solar.year}
              </div>
              <div className="mt-1.5 flex items-center gap-2.5">
                <MoonPhaseIcon
                  lunarDay={dayInfo.lunar.day}
                  monthLength={dayInfo.lunar.monthLength}
                  size={28}
                />
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
                    {dayInfo.lunar.day <= 10 ? `Mùng ${dayInfo.lunar.day}` : `Ngày ${dayInfo.lunar.day}`}{' '}
                    {dayInfo.lunarMonthName}
                  </h3>
                  <p className="text-xs text-[var(--ink-2)]">
                    Năm {dayInfo.yearCanChi.label} · Ngày {dayInfo.dayCanChi.label}
                  </p>
                </div>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                dayInfo.isHoangDao
                  ? 'bg-[var(--jade-soft)] text-[var(--jade)]'
                  : 'bg-[var(--surface-muted)] text-[var(--ink-2)]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  dayInfo.isHoangDao ? 'bg-[var(--jade)]' : 'bg-[var(--ink-3)]'
                }`}
              />
              {dayInfo.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[var(--hairline)] pt-3.5">
            <button
              type="button"
              onClick={() => openAddEventModal(dayInfo.solar)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)] active:scale-[0.98]"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm ghi chú / ngày giỗ
            </button>
            {onOpenDayView && (
              <button
                type="button"
                onClick={onOpenDayView}
                className="inline-flex items-center gap-1 rounded-2xl bg-[var(--surface-muted)] px-3.5 py-2 text-xs font-semibold text-[var(--ink)] transition hover:opacity-80"
              >
                Lịch Ngày
                <ChevronRight className="h-3.5 w-3.5 text-[var(--ink-2)]" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Section 1: Events & Holidays */}
      <div className="ios-card overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between gap-2 px-5 py-3.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-2)]">
            Sự kiện &amp; Lời nhắc
          </span>
          <div className="flex items-center gap-1.5">
            {holidayPrayerId && (
              <button
                type="button"
                onClick={() => openPrayerModal({ templateId: holidayPrayerId, dayInfo })}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--gold)] transition hover:opacity-80"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Văn khấn
              </button>
            )}
            <button
              type="button"
              onClick={() => openAddEventModal(dayInfo.solar)}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)] transition hover:opacity-80 active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm
            </button>
          </div>
        </div>

        {!hasItems ? (
          <div className="border-t border-[var(--hairline)] px-5 py-5 text-center text-xs text-[var(--ink-3)]">
            Không có sự kiện hay ghi chú nào trong ngày này.
          </div>
        ) : (
          <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
            {dayInfo.holidays.map((h, idx) => (
              <div key={`${h.name}-${idx}`} className="flex items-start gap-3.5 px-5 py-3.5">
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--ink)]">{h.name}</span>
                    <span className="text-[11px] font-medium text-[var(--ink-3)]">
                      {h.calendar === 'lunar' ? 'Âm lịch' : 'Dương lịch'}
                    </span>
                  </div>
                  {h.description && (
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-2)]">
                      {h.description}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {dayEvents.map(({ event, adjustedFrom30, yearsElapsed }) => {
              const cat = EVENT_CATEGORIES[event.category];
              return (
                <div key={event.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span
                        className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: cat.dotColor }}
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--ink)]">
                            {event.title}
                          </span>
                          <span className="text-[11px] font-medium text-[var(--ink-3)]">
                            {cat.shortLabel} · {event.calendarType === 'lunar' ? 'ÂL' : 'DL'}
                          </span>
                          {yearsElapsed !== undefined && yearsElapsed > 0 && (
                            <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--gold)]">
                              {event.category === 'gio'
                                ? `Giỗ lần ${yearsElapsed}`
                                : event.category === 'sinh_nhat'
                                  ? `${yearsElapsed} tuổi`
                                  : `${yearsElapsed} năm`}
                            </span>
                          )}
                        </div>
                        {adjustedFrom30 && (
                          <p className="mt-0.5 text-[11px] italic text-[var(--gold)]">
                            Tháng thiếu 29 ngày — tự động nhắc vào ngày 29.
                          </p>
                        )}
                        {event.note && (
                          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[var(--ink-2)]">
                            {event.note}
                          </p>
                        )}

                        {/* Quick v2.0 Action Pills */}
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          {event.category === 'gio' && (
                            <button
                              type="button"
                              onClick={() =>
                                openPrayerModal({
                                  templateId: 'ngay_gio',
                                  dayInfo,
                                  event,
                                  yearsElapsed,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--gold)] transition hover:opacity-80"
                            >
                              <BookOpen className="h-3 w-3" />
                              Đọc Văn Khấn
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openMemorialShareCard(event, dayInfo, yearsElapsed)}
                            className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] transition hover:opacity-80"
                          >
                            <Share2 className="h-3 w-3" />
                            Thiệp Zalo
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void exportIcsFile([event], `${event.title.replace(/\s+/g, '-')}-10-nam.ics`, 10)
                            }
                            title="Xuất lịch 10 năm (.ics)"
                            className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-2)] transition hover:text-[var(--ink)]"
                          >
                            <Download className="h-3 w-3" />
                            .ics
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => openEditEventModal(event)}
                        aria-label="Sửa sự kiện"
                        className="rounded-full p-2 text-[var(--ink-3)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEvent(event.id)}
                        aria-label="Xóa sự kiện"
                        className="rounded-full p-2 text-[var(--ink-3)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Inline Checklist if present */}
                  {event.checklist && event.checklist.length > 0 && (
                    <div className="mt-2.5 space-y-1 pl-6">
                      {event.checklist.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleEventChecklistItem(event.id, item.id)}
                          className="flex w-full items-center gap-2 rounded-xl py-1 text-left text-xs transition hover:opacity-80"
                        >
                          {item.done ? (
                            <CheckSquare className="h-3.5 w-3.5 shrink-0 text-[var(--jade)]" />
                          ) : (
                            <Square className="h-3.5 w-3.5 shrink-0 text-[var(--ink-3)]" />
                          )}
                          <span
                            className={
                              item.done ? 'text-[var(--ink-3)] line-through' : 'text-[var(--ink-2)]'
                            }
                          >
                            {item.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Giờ Hoàng Đạo Interactive Timeline */}
      <div className="ios-card rounded-3xl p-5">
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-2)]">
              Giờ Hoàng Đạo
            </h4>
            <p className="mt-0.5 text-xs text-[var(--ink-3)]">
              Chạm vào khung giờ để xem chi tiết Can Chi
            </p>
          </div>
          <span className="text-[11px] font-medium text-[var(--jade)]">6 khung giờ tốt</span>
        </div>

        <AuspiciousTimeline allHours={dayInfo.allHours} isToday={dayInfo.isToday} />
      </div>

      {/* Section 3: Collapsible Detailed Feng Shui / Lịch Vạn Niên */}
      <div className="ios-card overflow-hidden rounded-3xl">
        <button
          type="button"
          onClick={() => setShowFengShui((v) => !v)}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-[var(--surface-muted)]/50"
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-2)]">
              Chi tiết phong thủy &amp; Can Chi
            </div>
            <div className="mt-0.5 truncate text-xs text-[var(--ink-3)]">
              {dayInfo.dayCanChi.label} ({dayInfo.dayNapAm.name}) · {dayInfo.truc.name} · Hỷ Thần{' '}
              {dayInfo.huongXuatHanh.hyThan}
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-2)]">
            {showFengShui ? 'Thu gọn' : 'Xem thêm'}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${showFengShui ? 'rotate-180' : ''}`}
            />
          </span>
        </button>

        {showFengShui && (
          <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)] text-sm">
            <div
              className={`grid grid-cols-2 gap-4 px-5 py-3.5 ${
                showSummaryHeader ? 'sm:grid-cols-4 xl:grid-cols-2' : 'sm:grid-cols-4'
              }`}
            >
              <div>
                <div className="text-[11px] text-[var(--ink-3)]">Ngày</div>
                <div className="mt-0.5 font-semibold text-[var(--ink)]">{dayInfo.dayCanChi.label}</div>
                <div className="text-[11px] text-[var(--ink-2)]">{dayInfo.dayNapAm.name}</div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--ink-3)]">Tháng</div>
                <div className="mt-0.5 font-semibold text-[var(--ink)]">{dayInfo.monthCanChi.label}</div>
                <div className="text-[11px] text-[var(--ink-2)]">
                  {dayInfo.lunar.monthLength === 30 ? 'Tháng Đủ (30)' : 'Tháng Thiếu (29)'}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--ink-3)]">Năm</div>
                <div className="mt-0.5 font-semibold text-[var(--ink)]">
                  {dayInfo.yearCanChi.label}
                </div>
                <div className="text-[11px] text-[var(--ink-2)]">{dayInfo.yearNapAm.name}</div>
              </div>
              <div>
                <div className="text-[11px] text-[var(--ink-3)]">Pha Trăng</div>
                <div className="mt-0.5 font-semibold text-[var(--ink)]">Ngày {dayInfo.lunar.day}</div>
                <div className="text-[11px] text-[var(--ink-2)]">
                  {getMoonPhaseLabel(dayInfo.lunar.day, dayInfo.lunar.monthLength)}
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--jade)]" />
                  <span>
                    {dayInfo.isHoangDao ? 'Ngày Hoàng Đạo' : 'Ngày Hắc Đạo'} · {dayInfo.thanSat.name}
                  </span>
                </div>
                <span className="text-xs font-medium text-[var(--ink-2)]">
                  {dayInfo.truc.name} ({dayInfo.truc.rating})
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-2)]">
                {dayInfo.thanSat.meaning}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                <div className="rounded-2xl bg-[var(--surface-muted)] px-3.5 py-2.5">
                  <span className="font-semibold text-[var(--jade)]">Nên làm: </span>
                  <span className="text-[var(--ink-2)]">{dayInfo.truc.goodFor}</span>
                </div>
                <div className="rounded-2xl bg-[var(--surface-muted)] px-3.5 py-2.5">
                  <span className="font-semibold text-[var(--accent)]">Kiêng kỵ: </span>
                  <span className="text-[var(--ink-2)]">{dayInfo.truc.avoidFor}</span>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                  <Wind className="h-3.5 w-3.5 text-[var(--ink-2)]" />
                  <span>Tiết {dayInfo.solarTerm.name}</span>
                  {dayInfo.isSolarTermTransition && (
                    <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--gold)]">
                      Ngày chuyển tiết
                    </span>
                  )}
                </div>
                <span className="text-xs text-[var(--ink-3)]">
                  Mùa {dayInfo.solarTerm.season} · {dayInfo.solarTerm.longitude}°
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-2)]">
                {dayInfo.solarTerm.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-y-2 px-5 py-3.5 text-xs">
              <div className="flex items-center gap-2 text-[var(--ink-2)]">
                <Compass className="h-3.5 w-3.5 text-[var(--ink-3)]" />
                <span>
                  Hỷ Thần <strong className="text-[var(--ink)]">{dayInfo.huongXuatHanh.hyThan}</strong>
                  {' · '}
                  Tài Thần <strong className="text-[var(--ink)]">{dayInfo.huongXuatHanh.taiThan}</strong>
                </span>
              </div>
              <div className="text-[var(--ink-2)]">
                Tuổi xung:{' '}
                <strong className="text-[var(--accent)]">{dayInfo.tuoiXung.join(', ')}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
