import { describe, expect, it } from 'vitest';
import { formatCargo, formatEta, formatPct, formatPrice, formatRelativeTime } from '../utils/formatters';

describe('formatters', () => {
  it('formats prices and percentages cleanly', () => {
    expect(formatPrice(84.27)).toBe('$84.27');
    expect(formatPct(3.2)).toBe('+3.20%');
    expect(formatPct(-1.5)).toBe('-1.50%');
  });

  it('formats cargo and ETA', () => {
    expect(formatCargo(2000)).toBe('2.0Mbbl');
    expect(formatCargo(750)).toBe('750Kbbl');
    expect(formatEta(0.5)).toBe('12h');
    expect(formatEta(4)).toBe('4d');
  });

  it('handles Date, ISO string, and invalid date safely', () => {
    expect(formatRelativeTime(new Date())).toBe('just now');
    expect(formatRelativeTime(new Date(Date.now() - 120_000).toISOString())).toBe('2m ago');
    expect(formatRelativeTime('invalid-date')).toBe('just now');
  });
});
