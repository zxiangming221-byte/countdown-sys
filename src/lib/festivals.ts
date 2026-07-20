import { daysUntil, parseLocalDate } from '@/lib/countdown'

export interface FestivalOccurrence {
  zh: string
  en: string
  /** YYYY-MM-DD of the next occurrence */
  date: string
  days: number
}

interface SolarFestival {
  zh: string
  en: string
  month: number
  day: number
}

/** Fixed Gregorian-date festivals (CN + common). */
const SOLAR_FESTIVALS: SolarFestival[] = [
  { zh: '元旦', en: "NEW YEAR'S DAY", month: 1, day: 1 },
  { zh: '情人节', en: "VALENTINE'S DAY", month: 2, day: 14 },
  { zh: '妇女节', en: "WOMEN'S DAY", month: 3, day: 8 },
  { zh: '植树节', en: 'ARBOR DAY', month: 3, day: 12 },
  { zh: '劳动节', en: 'LABOUR DAY', month: 5, day: 1 },
  { zh: '青年节', en: 'YOUTH DAY', month: 5, day: 4 },
  { zh: '儿童节', en: "CHILDREN'S DAY", month: 6, day: 1 },
  { zh: '建党节', en: 'CPC FOUNDING DAY', month: 7, day: 1 },
  { zh: '建军节', en: 'ARMY DAY', month: 8, day: 1 },
  { zh: '教师节', en: "TEACHERS' DAY", month: 9, day: 10 },
  { zh: '国庆节', en: 'NATIONAL DAY', month: 10, day: 1 },
  { zh: '万圣节', en: "ALL SAINTS' DAY", month: 11, day: 1 },
  { zh: '双十一', en: "SINGLES' DAY", month: 11, day: 11 },
  { zh: '平安夜', en: 'CHRISTMAS EVE', month: 12, day: 24 },
  { zh: '圣诞节', en: 'CHRISTMAS', month: 12, day: 25 },
  { zh: '跨年', en: "NEW YEAR'S EVE", month: 12, day: 31 },
]

/**
 * Lunar-calendar festivals, hardcoded per Gregorian date (verified against
 * astronomical-almanac / HKO calendar sources). Coverage: 2026-2029 complete;
 * 2030 partial (除夕 / 春节 / 元宵 / 清明 only — dates we could verify).
 */
const LUNAR_FESTIVALS: { zh: string; en: string; date: string }[] = [
  // ── 2026 ──────────────────────────────────────────────
  { zh: '腊八节', en: 'LABA FESTIVAL', date: '2026-01-26' },
  { zh: '除夕', en: "CHINESE NEW YEAR'S EVE", date: '2026-02-16' },
  { zh: '春节', en: 'SPRING FESTIVAL', date: '2026-02-17' },
  { zh: '元宵节', en: 'LANTERN FESTIVAL', date: '2026-03-03' },
  { zh: '清明节', en: 'QINGMING FESTIVAL', date: '2026-04-05' },
  { zh: '端午节', en: 'DRAGON BOAT FESTIVAL', date: '2026-06-19' },
  { zh: '七夕节', en: 'QIXI FESTIVAL', date: '2026-08-19' },
  { zh: '中元节', en: 'ZHONGYUAN FESTIVAL', date: '2026-08-27' },
  { zh: '中秋节', en: 'MID-AUTUMN FESTIVAL', date: '2026-09-25' },
  { zh: '重阳节', en: 'DOUBLE NINTH FESTIVAL', date: '2026-10-18' },
  // ── 2027 ──────────────────────────────────────────────
  { zh: '腊八节', en: 'LABA FESTIVAL', date: '2027-01-15' },
  { zh: '除夕', en: "CHINESE NEW YEAR'S EVE", date: '2027-02-05' },
  { zh: '春节', en: 'SPRING FESTIVAL', date: '2027-02-06' },
  { zh: '元宵节', en: 'LANTERN FESTIVAL', date: '2027-02-20' },
  { zh: '清明节', en: 'QINGMING FESTIVAL', date: '2027-04-05' },
  { zh: '端午节', en: 'DRAGON BOAT FESTIVAL', date: '2027-06-09' },
  { zh: '七夕节', en: 'QIXI FESTIVAL', date: '2027-08-08' },
  { zh: '中元节', en: 'ZHONGYUAN FESTIVAL', date: '2027-08-16' },
  { zh: '中秋节', en: 'MID-AUTUMN FESTIVAL', date: '2027-09-15' },
  { zh: '重阳节', en: 'DOUBLE NINTH FESTIVAL', date: '2027-10-08' },
  // ── 2028 ──────────────────────────────────────────────
  { zh: '腊八节', en: 'LABA FESTIVAL', date: '2028-01-04' },
  { zh: '除夕', en: "CHINESE NEW YEAR'S EVE", date: '2028-01-25' },
  { zh: '春节', en: 'SPRING FESTIVAL', date: '2028-01-26' },
  { zh: '元宵节', en: 'LANTERN FESTIVAL', date: '2028-02-09' },
  { zh: '清明节', en: 'QINGMING FESTIVAL', date: '2028-04-04' },
  { zh: '端午节', en: 'DRAGON BOAT FESTIVAL', date: '2028-05-28' },
  { zh: '七夕节', en: 'QIXI FESTIVAL', date: '2028-08-26' },
  { zh: '中元节', en: 'ZHONGYUAN FESTIVAL', date: '2028-09-03' },
  { zh: '中秋节', en: 'MID-AUTUMN FESTIVAL', date: '2028-10-03' },
  { zh: '重阳节', en: 'DOUBLE NINTH FESTIVAL', date: '2028-10-26' },
  // ── 2029 ──────────────────────────────────────────────
  { zh: '腊八节', en: 'LABA FESTIVAL', date: '2029-01-22' },
  { zh: '除夕', en: "CHINESE NEW YEAR'S EVE", date: '2029-02-12' },
  { zh: '春节', en: 'SPRING FESTIVAL', date: '2029-02-13' },
  { zh: '元宵节', en: 'LANTERN FESTIVAL', date: '2029-02-27' },
  { zh: '清明节', en: 'QINGMING FESTIVAL', date: '2029-04-04' },
  { zh: '端午节', en: 'DRAGON BOAT FESTIVAL', date: '2029-06-16' },
  { zh: '七夕节', en: 'QIXI FESTIVAL', date: '2029-08-16' },
  { zh: '中元节', en: 'ZHONGYUAN FESTIVAL', date: '2029-08-24' },
  { zh: '中秋节', en: 'MID-AUTUMN FESTIVAL', date: '2029-09-22' },
  { zh: '重阳节', en: 'DOUBLE NINTH FESTIVAL', date: '2029-10-16' },
  // ── 2030 (partial — verified entries only) ───────────
  { zh: '除夕', en: "CHINESE NEW YEAR'S EVE", date: '2030-02-02' },
  { zh: '春节', en: 'SPRING FESTIVAL', date: '2030-02-03' },
  { zh: '元宵节', en: 'LANTERN FESTIVAL', date: '2030-02-17' },
  { zh: '清明节', en: 'QINGMING FESTIVAL', date: '2030-04-05' },
]

/** Next `count` festivals from today, ascending by date. Rolls over year boundaries. */
export function upcomingFestivals(now: Date = new Date(), count = 8): FestivalOccurrence[] {
  const year = now.getFullYear()
  const occ: FestivalOccurrence[] = []

  for (const f of SOLAR_FESTIVALS) {
    for (const y of [year, year + 1]) {
      const dateStr = `${y}-${String(f.month).padStart(2, '0')}-${String(f.day).padStart(2, '0')}`
      const days = daysUntil(dateStr, now)
      if (days >= 0) occ.push({ zh: f.zh, en: f.en, date: dateStr, days })
    }
  }

  for (const f of LUNAR_FESTIVALS) {
    const days = daysUntil(f.date, now)
    if (days >= 0) occ.push({ zh: f.zh, en: f.en, date: f.date, days })
  }

  occ.sort(
    (a, b) => a.days - b.days || parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime(),
  )
  return occ.slice(0, count)
}
