import { describe, expect, it } from 'vitest';
import { buildDailyReminderSpecs, parseTimeString } from '../src/lib/reminders';

describe('Daily local reminders helper', () => {
  it('parses valid HH:MM time strings and rejects invalid values', () => {
    expect(parseTimeString('07:30')).toEqual({ hour: 7, minute: 30 });
    expect(parseTimeString('19:05')).toEqual({ hour: 19, minute: 5 });
    expect(parseTimeString('25:99')).toBeNull();
    expect(parseTimeString('')).toBeNull();
  });

  it('builds up to 2 deterministic daily reminder specs when active and none when disabled', () => {
    expect(
      buildDailyReminderSpecs({ activo: false, hora1: '07:30', hora2: '19:30' }, 8)
    ).toEqual([]);

    const specs = buildDailyReminderSpecs({ activo: true, hora1: '07:30', hora2: '19:00' }, 8);
    expect(specs).toHaveLength(2);
    expect(specs[0].id).toBe(1001);
    expect(specs[0].hour).toBe(7);
    expect(specs[0].minute).toBe(30);
    expect(specs[0].body).toContain('8');
    expect(specs[1].id).toBe(1002);
    expect(specs[1].hour).toBe(19);
  });
});
