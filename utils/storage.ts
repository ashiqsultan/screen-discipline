import { storage } from '#imports';

// Days of the week (0 = Sunday, 1 = Monday, etc.)
export const DAYS_OF_WEEK = [
  { value: 0, label: 'S' },
  { value: 1, label: 'M' },
  { value: 2, label: 'T' },
  { value: 3, label: 'W' },
  { value: 4, label: 'T' },
  { value: 5, label: 'F' },
  { value: 6, label: 'S' },
] as const;

// Interface for a blocked site with time range and days
export interface BlockedSite {
  url: string;
  startTime: string;   // Format: "HH:MM" in 24-hour format
  endTime: string;     // Format: "HH:MM" in 24-hour format
  blockedDays: number[]; // Array of day numbers (0 = Sunday, 6 = Saturday)
  isAllDay?: boolean;  // If true, blocks all day regardless of time range
}

export const blockedSitesStorage = storage.defineItem<BlockedSite[]>('local:blockedSites', {
  fallback: [],
});

export const disciplineMessageStorage = storage.defineItem<string>('local:disciplineMessage', {
  fallback: 'This site has been blocked to help you stay focused.',
});

// Check if current time is within a blocked time range
export const isWithinTimeRange = (startTime: string, endTime: string, isAllDay?: boolean): boolean => {
  if (isAllDay) return true;
  
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  
  // Handle overnight ranges (e.g., 10 PM to 6 AM)
  if (startMinutes > endMinutes) {
    // Current time is either after start OR before end
    return currentMinutes >= startMinutes || currentMinutes < endMinutes;
  }
  
  // Normal range (e.g., 9 AM to 9 PM)
  return currentMinutes >= startMinutes && currentMinutes < endMinutes;
};

// Check if current day is in the blocked days list
export const isBlockedDay = (blockedDays: number[]): boolean => {
  const currentDay = new Date().getDay(); // 0 = Sunday, 6 = Saturday
  return blockedDays.includes(currentDay);
};
