import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns zero for an on-time return', () => {
    expect(
      calculateFine(
        new Date('2026-12-10T12:00:00Z'),
        new Date('2026-12-10T12:00:00Z'),
        2,
      ),
    ).toBe(0);
  });

  it('charges for every late day', () => {
    expect(
      calculateFine(
        new Date('2026-12-10T12:00:00Z'),
        new Date('2026-12-13T12:00:00Z'),
        5,
      ),
    ).toBe(15);
  });
});
