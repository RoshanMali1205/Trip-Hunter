import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'inr', standalone: true })
export class InrCurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined, currency = 'INR'): string {
    if (value == null) {
      return '—';
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  }
}

@Pipe({ name: 'tripDate', standalone: true })
export class TripDatePipe implements PipeTransform {
  transform(start: string | null, end?: string | null): string {
    if (!start) {
      return 'Dates TBD';
    }
    const startDate = new Date(start);
    const fmt = (d: Date) =>
      d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    if (!end) {
      return fmt(startDate);
    }
    return `${fmt(startDate)} → ${fmt(new Date(end))}`;
  }
}

/** UTC-based day number for a calendar date, so DST shifts never change the difference. */
function dayNumber(year: number, monthIndex: number, day: number): number {
  return Date.UTC(year, monthIndex, day) / 86_400_000;
}

function parseDayNumber(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const result = dayNumber(year, month - 1, day);
  // Reject dates that roll over, such as 2026-02-30.
  const parsed = new Date(result * 86_400_000);
  return parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day ? result : null;
}

/**
 * Calendar days from today (local time) until a trip's `YYYY-MM-DD` start date.
 * Impure so an unchanged date is recalculated whenever the view is checked, e.g. after midnight.
 */
@Pipe({ name: 'tripCountdown', standalone: true, pure: false })
export class TripCountdownPipe implements PipeTransform {
  transform(start: string | null | undefined): string {
    const startDay = start ? parseDayNumber(start) : null;
    if (startDay === null) return 'Dates TBD';

    const now = new Date();
    const days = startDay - dayNumber(now.getFullYear(), now.getMonth(), now.getDate());
    if (days < 0) return 'In progress / past';
    if (days === 0) return 'Today';
    return days === 1 ? '1 day to go' : `${days} days to go`;
  }
}

@Pipe({ name: 'statusLabel', standalone: true })
export class StatusLabelPipe implements PipeTransform {
  transform(status: string): string {
    return status.replaceAll('_', ' ');
  }
}
