/**
 * Footer "last updated" date.
 *
 * The date is derived from the current day at render time, so the footer always
 * shows today's date. It updates itself daily and after any code change — no
 * manual edit of the footer is needed.
 */

function formatToday(locale: string): string {
  const parts = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(new Date());

  const part = (type: "day" | "month" | "year") =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("day")} ${part("month")}, ${part("year")}`;
}

export function lastUpdatedEnglish(): string {
  return `Last updated on: ${formatToday("en-GB")}`;
}

export function lastUpdatedHindi(): string {
  return `अंतिम अद्यतन: ${formatToday("hi-IN")}`;
}
