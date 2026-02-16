/**
 * Extracts a simple numeric value from salary range for sorting.
 * Best effort: LPA → lakhs, k/month → thousands * 12 for rough annual.
 */
export function extractSalarySortValue(salaryRange: string): number {
  const lower = salaryRange.toLowerCase();
  const numbers = salaryRange.match(/\d+(?:\.\d+)?/g);
  if (!numbers || numbers.length === 0) return 0;
  const max = Math.max(...numbers.map(Number));
  if (lower.includes('lpa')) {
    return max * 100000; // LPA to annual rupees
  }
  if (lower.includes('k') && lower.includes('month')) {
    return max * 1000 * 12; // k/month to rough annual
  }
  return max;
}
