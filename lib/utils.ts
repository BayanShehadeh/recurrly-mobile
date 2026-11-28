import dayjs from "dayjs";

/**
 * Formats a date for UI display.
 * Default matches the home balance card: "MM/DD" (e.g. 03/18).
 */
export function formatDate(
  date: string | number | Date,
  format = "MM/DD",
): string {
  const parsed = dayjs(date);

  if (!parsed.isValid()) {
    return "";
  }

  return parsed.format(format);
}

/**
 * Formats a number as currency for UI display.
 * Default: USD with 2 decimal places (e.g. $2,489.48).
 */
export function formatCurrency(
  amount: number,
  currency = "USD",
  locale = "en-US",
): string {
  if (!Number.isFinite(amount)) {
    return "";
  }

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats a date/time for subscription card details.
 * Example: "2025-03-20T10:00:00.000Z" → "03/20/2025".
 */
export function formatSubscriptionDateTime(value?: string): string {
  if (!value) return "Not provided";
  const parsedDate = dayjs(value);
  return parsedDate.isValid()
    ? parsedDate.format("MM/DD/YYYY")
    : "Not provided";
}

/**
 * Formats a subscription status for UI display.
 * Example: "active" → "Active".
 */
export function formatStatusLabel(value?: string): string {
  if (!value) return "Unknown";
  return value.charAt(0).toUpperCase() + value.slice(1);
}
