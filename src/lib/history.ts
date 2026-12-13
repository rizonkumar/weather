import type { MeteoArchive } from "@/api/open-meteo";

export const HISTORY_YEARS = 10;
/** Days either side of the date used for the "usual" figures. */
const WINDOW = 3;
/** The archive runs a few days behind real time. */
const ARCHIVE_LAG_DAYS = 3;

const iso = (d: Date) => d.toISOString().slice(0, 10);
const shift = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return iso(d);
};

/** Archive range covering the same date in each of the last 10 years (± window). */
export function historyRange(todayKey: string) {
  const year = Number(todayKey.slice(0, 4));
  const start = shift(`${year - HISTORY_YEARS}${todayKey.slice(4)}`, -WINDOW);
  return { start, end: shift(todayKey, -ARCHIVE_LAG_DAYS) };
}

export interface YearOnDate {
  year: number;
  max: number;
  min: number;
  rain: number;
}

export interface HistorySummary {
  years: YearOnDate[];
  usualMax: number;
  usualMin: number;
  /** Share of days in the window with at least 1 mm of rain, 0–1. */
  rainyShare: number;
  warmest: YearOnDate;
  coldest: YearOnDate;
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function summarizeHistory(data: MeteoArchive, todayKey: string): HistorySummary | null {
  const { time, temperature_2m_max: maxes, temperature_2m_min: mins, precipitation_sum: rain } =
    data.daily;
  const index = new Map(time.map((t, i) => [t, i]));
  const thisYear = Number(todayKey.slice(0, 4));
  const monthDay = todayKey.slice(4);

  const years: YearOnDate[] = [];
  const windowMax: number[] = [];
  const windowMin: number[] = [];
  let rainyDays = 0;
  let windowDays = 0;

  for (let year = thisYear - HISTORY_YEARS; year < thisYear; year++) {
    const date = `${year}${monthDay}`;
    const i = index.get(date);
    if (i !== undefined && maxes[i] != null && mins[i] != null) {
      years.push({ year, max: maxes[i]!, min: mins[i]!, rain: rain[i] ?? 0 });
    }
    for (let offset = -WINDOW; offset <= WINDOW; offset++) {
      const j = index.get(shift(date, offset));
      if (j === undefined || maxes[j] == null || mins[j] == null) continue;
      windowMax.push(maxes[j]!);
      windowMin.push(mins[j]!);
      windowDays++;
      if ((rain[j] ?? 0) >= 1) rainyDays++;
    }
  }

  if (years.length < 3 || windowDays === 0) return null;

  return {
    years,
    usualMax: mean(windowMax),
    usualMin: mean(windowMin),
    rainyShare: rainyDays / windowDays,
    warmest: years.reduce((a, b) => (b.max > a.max ? b : a)),
    coldest: years.reduce((a, b) => (b.min < a.min ? b : a)),
  };
}
