import { formatTwd, formatYen, toTwd } from './currency';

it('formats yen with thousands separators', () => {
  expect(formatYen(0)).toBe('¥0');
  expect(formatYen(143300)).toBe('¥143,300');
});

it('converts at the planning rate and rounds to whole TWD', () => {
  expect(toTwd(2900, 0.22)).toBe(638);
  expect(formatTwd(143300, 0.22)).toBe('約 NT$31,526');
});
