import { storage } from '#imports';

// Days of the week (0 = Sunday, 1 = Monday, etc.)
export const DAYS_OF_WEEK = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
] as const;

// Interface for a blocked site with time range and days
export interface BlockedSite {
  url: string;
  startTime: string;   // Format: "HH:MM" in 24-hour format
  endTime: string;     // Format: "HH:MM" in 24-hour format
  blockedDays: number[]; // Array of day numbers (0 = Sunday, 6 = Saturday)
}

export const blockedSitesStorage = storage.defineItem<BlockedSite[]>('local:blockedSites', {
  fallback: [],
});

export const disciplineMessageStorage = storage.defineItem<string>('local:disciplineMessage', {
  fallback: 'This site has been blocked to help you stay focused.',
});

// Generate time options in 30-minute intervals
export const generateTimeOptions = (): { value: string; label: string }[] => {
  const options: { value: string; label: string }[] = [];
  
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const value = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      
      // Format for display (12-hour format with AM/PM)
      const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
      const amPm = hour < 12 ? 'AM' : 'PM';
      const label = `${displayHour}:${minute.toString().padStart(2, '0')} ${amPm}`;
      
      options.push({ value, label });
    }
  }
  
  return options;
};

// Check if current time is within a blocked time range
export const isWithinTimeRange = (startTime: string, endTime: string): boolean => {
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
