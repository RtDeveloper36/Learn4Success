import { describe, expect, it } from 'vitest';
import { formatINR, paiseToInput, rupeesToPaise } from '../lib/money';
import { formatMobile, normalizeMobile } from '../lib/phone';
import { addDaysKey, daysBetween, istDay, istDayStart, timeLabel } from '../lib/ist';
import { fillTemplate, waLink } from '../lib/whatsapp';
import { settingsInput, shiftInput, seatBulkInput } from '../lib/schemas';

describe('money in paise', () => {
  it('parses rupees exactly, without floating-point drift', () => {
    expect(rupeesToPaise('800')).toBe(80000);
    expect(rupeesToPaise('1,250.5')).toBe(125050);
    expect(rupeesToPaise('0.1')).toBe(10);
    expect(rupeesToPaise('₹ 99.99')).toBe(9999);
    expect(rupeesToPaise(19.99)).toBe(1999);
    expect(rupeesToPaise('-5')).toBeNull();
    expect(rupeesToPaise('1.234')).toBeNull();
    expect(rupeesToPaise('abc')).toBeNull();
  });
  it('shows ₹ with Indian digit grouping', () => {
    expect(formatINR(12345600)).toBe('₹1,23,456');
    expect(formatINR(125050)).toBe('₹1,250.50');
    expect(paiseToInput(80000)).toBe('800');
    expect(paiseToInput(125050)).toBe('1250.50');
  });
});

describe('mobile numbers', () => {
  it('accepts common Indian formats', () => {
    for (const v of ['9876543210', '+91 98765 43210', '09876543210', '91-9876543210']) expect(normalizeMobile(v)).toBe('9876543210');
    expect(formatMobile('9876543210')).toBe('98765 43210');
  });
  it('rejects non-mobile numbers', () => {
    for (const v of ['12345', '5876543210', '98765432101', '']) expect(normalizeMobile(v)).toBeNull();
  });
});

describe('IST day boundaries', () => {
  it('a UTC instant late in the evening is already the next day in India', () => {
    expect(istDay(new Date('2026-12-07T18:29:59.999Z'))).toBe('2026-12-07');
    expect(istDay(new Date('2026-12-07T18:30:00.000Z'))).toBe('2026-12-08');
  });
  it('an IST day starts at 18:30 UTC the evening before', () => {
    expect(istDayStart('2026-12-08').toISOString()).toBe('2026-12-07T18:30:00.000Z');
    expect(istDay(istDayStart('2026-01-01'))).toBe('2026-01-01');
  });
  it('counts and adds days across month and year ends', () => {
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
    expect(addDaysKey('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDaysKey('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('labels times', () => {
    expect(timeLabel('06:00')).toBe('6:00 AM');
    expect(timeLabel('14:30')).toBe('2:30 PM');
    expect(timeLabel('00:00')).toBe('12:00 AM');
    expect(timeLabel('06:00', 'hi')).toBe('सुबह 6:00');
  });
});

describe('WhatsApp links', () => {
  it('encodes Hindi, emoji, ₹ and new lines', () => {
    const text = 'नमस्ते 🙏\nफ़ीस ₹800 & सीट 12';
    const link = waLink('+91 98765 43210', text)!;
    expect(link.startsWith('https://wa.me/919876543210?text=')).toBe(true);
    expect(decodeURIComponent(link.split('text=')[1])).toBe(text);
    expect(link.split('text=')[1]).not.toMatch(/[\s&#]/);
  });
  it('refuses a bad number', () => {
    expect(waLink('12345', 'hi')).toBeNull();
  });
  it('fills placeholders and leaves unknown ones', () => {
    expect(fillTemplate('Namaste {name} ji, ₹{amount} due on {dueDate}. {other}', { name: 'Rahul', amount: '800', dueDate: '10 Dec' })).toBe('Namaste Rahul ji, ₹800 due on 10 Dec. {other}');
  });
});

describe('setup validation', () => {
  it('normalizes phone numbers and checks the UPI ID', () => {
    const ok = settingsInput.parse({
      library: { name: 'L4S', address: '', phone: '+91 98765 43210', whatsapp: '', upiId: '9876543210@ybl', upiPayee: 'L4S' },
      admissionFeePaise: 20000,
      rulesText: '',
      defaultLang: 'hi',
      zones: ['AC'],
    });
    expect(ok.library.phone).toBe('9876543210');
    expect(() => settingsInput.parse({ ...ok, library: { ...ok.library, upiId: 'not a upi' } })).toThrow();
  });
  it('rejects a timed shift that starts and ends at the same time', () => {
    expect(() => shiftInput.parse({ name: 'X', start: '06:00', end: '06:00', allDay: false, color: '#9AFF01' })).toThrow();
    expect(shiftInput.parse({ name: '24×7', start: '00:00', end: '00:00', allDay: true, color: '#9AFF01' }).allDay).toBe(true);
  });
  it('limits a seat batch to 300', () => {
    expect(() => seatBulkInput.parse({ prefix: '', from: 1, to: 400, zone: 'AC', girlsOnly: false })).toThrow();
    expect(seatBulkInput.parse({ prefix: 'A-', from: 1, to: 40, zone: 'AC', girlsOnly: true }).to).toBe(40);
  });
});
