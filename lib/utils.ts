import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date, locale = "th"): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
}

export function formatTime(date: Date, locale = "th"): string {
  return new Intl.DateTimeFormat(locale, { timeStyle: "short" }).format(date);
}

export function formatNumber(n: number, locale = "th"): string {
  return new Intl.NumberFormat(locale).format(n);
}
