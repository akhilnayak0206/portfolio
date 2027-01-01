// Single source of truth for experience. Nothing here ever needs a yearly edit.
// Career start: 1 August 2020, India time.
export const CAREER_START = { year: 2020, month: 7, day: 1 }; // month is 0-indexed

const IST_OFFSET = 5.5 * 60 * 60 * 1000;

export type Experience = {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

// Calendar-accurate difference. Always counted in IST, so the server and every
// visitor's browser agree on the number.
export function getExperience(now: number = Date.now()): Experience {
  const d = new Date(now + IST_OFFSET);
  let months =
    (d.getUTCFullYear() - CAREER_START.year) * 12 +
    d.getUTCMonth() -
    CAREER_START.month;
  let days = d.getUTCDate() - CAREER_START.day;
  if (days < 0) {
    months -= 1;
    days += new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 0)
    ).getUTCDate();
  }
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days,
    hours: d.getUTCHours(),
    minutes: d.getUTCMinutes(),
    seconds: d.getUTCSeconds(),
  };
}
