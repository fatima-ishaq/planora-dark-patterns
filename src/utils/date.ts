/**
 * Date utilities for Planora mock data
 * Format required: "12 Nov 2026"
 */

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export function formatDate(date: Date): string {
  const day = date.getDate();
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function getMockDateOffsets() {
  const now = new Date();
  
  // Trial started 10 days ago
  const trialStartDate = new Date(now);
  trialStartDate.setDate(now.getDate() - 10);

  // Trial ends in 4 days
  const trialEndDate = new Date(now);
  trialEndDate.setDate(now.getDate() + 4);

  return {
    todayFormatted: formatDate(now),
    trialStartDateFormatted: formatDate(trialStartDate),
    trialEndDateFormatted: formatDate(trialEndDate),
    daysRemaining: 4,
  };
}
