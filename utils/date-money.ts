import { differenceInCalendarDays, format } from "date-fns";

export type Currency = "USD" | "EUR" | "GBP" | "NGN" | "INR";

/** Where a currency is at home, for its way of grouping digits: ₹1,10,000 but $110,000. */
const HOME: Record<Currency, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB",
  NGN: "en-NG",
};

export const formatMoney = (amount: number | null | undefined, currency?: Currency | null) => {
  if (!amount) return "";
  const code = currency ?? "USD";
  return new Intl.NumberFormat(HOME[code], {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (date: string | Date | null | undefined) =>
  date ? format(new Date(date), "d MMM yyyy") : "";

/** "today", "yesterday", "on Monday" or "on 3 Dec". */
export const whenText = (date: string | Date) => {
  const day = new Date(date);
  const ago = differenceInCalendarDays(new Date(), day);
  if (ago <= 0) return "today";
  if (ago === 1) return "yesterday";
  if (ago < 7) return `on ${format(day, "EEEE")}`;
  return `on ${format(day, "d MMM")}`;
};
