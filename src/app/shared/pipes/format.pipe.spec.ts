import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TripCountdownPipe } from './format.pipe';

@Component({
  imports: [TripCountdownPipe],
  template: `{{ start | tripCountdown }}`,
})
class HostComponent {
  readonly start = '2026-11-14';
  readonly cdr = inject(ChangeDetectorRef);
}

describe('TripCountdownPipe', () => {
  const pipe = new TripCountdownPipe();

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 10, 9, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([null, undefined, '', 'soon', '2026-02-30', '2026-13-01'])(
    'shows "Dates TBD" for %s',
    (value) => {
      expect(pipe.transform(value)).toBe('Dates TBD');
    },
  );

  it.each([
    ['2026-11-14', '4 days to go'],
    ['2026-11-11', '1 day to go'],
    ['2026-11-10', 'Today'],
    ['2026-11-09', 'In progress / past'],
    ['2027-01-09', '60 days to go'],
  ])('formats %s as "%s"', (start, expected) => {
    expect(pipe.transform(start)).toBe(expected);
  });

  it('gives the same answer at any time of the local day', () => {
    for (const [hour, minute] of [
      [0, 0],
      [5, 29],
      [12, 0],
      [23, 59],
    ]) {
      vi.setSystemTime(new Date(2026, 10, 10, hour, minute));
      expect(pipe.transform('2026-11-10')).toBe('Today');
      expect(pipe.transform('2026-11-11')).toBe('1 day to go');
    }
  });

  it('recalculates on the next view check after midnight', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('4 days to go');

    vi.setSystemTime(new Date(2026, 10, 11, 0, 1));
    fixture.componentInstance.cdr.markForCheck();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('3 days to go');
  });
});
