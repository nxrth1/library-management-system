export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const lateMilliseconds = returnDate.getTime() - dueDate.getTime();
  if (lateMilliseconds <= 0) return 0;

  const lateDays = Math.ceil(lateMilliseconds / millisecondsPerDay);
  return lateDays * Math.max(0, ratePerDay);
}
