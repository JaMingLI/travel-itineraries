/** `2900` -> `¥2,900`. */
export function formatYen(yen: number): string {
  return `¥${yen.toLocaleString('en-US')}`;
}

/** Convert yen to whole TWD at the trip's planning rate. */
export function toTwd(yen: number, exchangeRate: number): number {
  return Math.round(yen * exchangeRate);
}

/** `2900` at 0.22 -> `約 NT$638`. */
export function formatTwd(yen: number, exchangeRate: number): string {
  return `約 NT$${toTwd(yen, exchangeRate).toLocaleString('en-US')}`;
}
