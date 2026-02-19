import { create } from 'zustand';
import { blockedSitesStorage, disciplineMessageStorage, BlockedSite, DAYS_OF_WEEK } from '@/utils/storage';

// URL validation regex - matches domain names with optional protocol
const URL_REGEX = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/[\w.-]*)*\/?$/i;

// Default to all days selected
const ALL_DAYS = DAYS_OF_WEEK.map(d => d.value);

interface BlockedSitesState {
  // Data state
  blockedSites: BlockedSite[];
  disciplineMessage: string;
  
  // Form state
  showForm: boolean;
  editingUrl: string | null;
  inputUrl: string;
  startTime: string;
  endTime: string;
  selectedDays: number[];
  showDaysDropdown: boolean;
  error: string;
  isAllDay: boolean;
  isEveryDay: boolean;
  
  // UI state
  messageSaved: boolean;
  showDisciplineMessage: boolean;
  showBlockedSites: boolean;
  
  // Actions - Data
  setBlockedSites: (sites: BlockedSite[]) => void;
  setDisciplineMessage: (message: string) => void;
  
  // Actions - Form
  setInputUrl: (url: string) => void;
  setStartTime: (time: string) => void;
  setEndTime: (time: string) => void;
  setSelectedDays: (days: number[]) => void;
  toggleDay: (dayValue: number) => void;
  setShowDaysDropdown: (show: boolean) => void;
  setError: (error: string) => void;
  setIsAllDay: (isAllDay: boolean) => void;
  setIsEveryDay: (isEveryDay: boolean) => void;
  
  // Actions - UI
  setShowForm: (show: boolean) => void;
  setShowDisciplineMessage: (show: boolean) => void;
  setShowBlockedSites: (show: boolean) => void;
  
  // Actions - Business Logic
  handleAddNew: () => void;
  handleEditSite: (site: BlockedSite) => void;
  handleCancelEdit: () => void;
  handleAddOrUpdateSite: () => Promise<void>;
  handleRemoveSite: (url: string) => Promise<void>;
  handleSaveMessage: () => Promise<void>;
  resetForm: () => void;
}

const normalizeUrl = (url: string): string => {
  let normalized = url.trim().toLowerCase();
  normalized = normalized.replace(/^https?:\/\//, '');
  normalized = normalized.replace(/\/$/, '');
  return normalized;
};

const validateUrl = (url: string): boolean => {
  return URL_REGEX.test(url.trim());
};

export const useBlockedSitesStore = create<BlockedSitesState>((set, get) => ({
  // Initial state
  blockedSites: [],
  disciplineMessage: '',
  showForm: false,
  editingUrl: null,
  inputUrl: '',
  startTime: '09:00',
  endTime: '21:00',
  selectedDays: ALL_DAYS,
  showDaysDropdown: false,
  error: '',
  messageSaved: false,
  showDisciplineMessage: false,
  showBlockedSites: false,
  isAllDay: true,
  isEveryDay: true,
  
  // Data setters
  setBlockedSites: (sites) => set({ blockedSites: sites }),
  setDisciplineMessage: (message) => set({ disciplineMessage: message }),
  
  // Form setters
  setInputUrl: (url) => set({ inputUrl: url, error: '' }),
  setStartTime: (time) => set({ startTime: time }),
  setEndTime: (time) => set({ endTime: time }),
  setSelectedDays: (days) => set({ selectedDays: days }),
  toggleDay: (dayValue) => set((state) => ({
    selectedDays: state.selectedDays.includes(dayValue)
      ? state.selectedDays.filter(d => d !== dayValue)
      : [...state.selectedDays, dayValue]
  })),
  setShowDaysDropdown: (show) => set({ showDaysDropdown: show }),
  setError: (error) => set({ error }),
  setIsAllDay: (isAllDay) => set({ isAllDay }),
  setIsEveryDay: (isEveryDay) => {
    if (isEveryDay) {
      set({ isEveryDay, selectedDays: ALL_DAYS });
    } else {
      set({ isEveryDay });
    }
  },
  
  // UI setters
  setShowForm: (show) => set({ showForm: show }),
  setShowDisciplineMessage: (show) => set({ showDisciplineMessage: show }),
  setShowBlockedSites: (show) => set({ showBlockedSites: show }),
  
  // Business logic
  resetForm: () => set({
    inputUrl: '',
    startTime: '09:00',
    endTime: '21:00',
    selectedDays: ALL_DAYS,
    error: '',
    showForm: false,
    editingUrl: null,
    showDaysDropdown: false,
    isAllDay: true,
    isEveryDay: true,
  }),
  
  handleAddNew: () => {
    get().resetForm();
    set({ showForm: true });
  },
  
  handleEditSite: (site) => set({
    inputUrl: site.url,
    startTime: site.startTime,
    endTime: site.endTime,
    selectedDays: site.blockedDays,
    editingUrl: site.url,
    showForm: true,
    error: '',
    isAllDay: site.isAllDay || false,
    isEveryDay: site.blockedDays.length === 7,
  }),
  
  handleCancelEdit: () => get().resetForm(),
  
  handleAddOrUpdateSite: async () => {
    const state = get();
    const trimmedUrl = state.inputUrl.trim();
    
    if (!trimmedUrl) {
      set({ error: 'Please enter a URL' });
      return;
    }

    if (!validateUrl(trimmedUrl)) {
      set({ error: 'Please enter a valid URL (e.g., example.com or https://example.com)' });
      return;
    }

    const normalizedUrl = normalizeUrl(trimmedUrl);

    // Check for duplicate only if not editing or if URL changed
    if (!state.editingUrl && state.blockedSites.some(site => site.url === normalizedUrl)) {
      set({ error: 'This site is already in the blocked list' });
      return;
    }

    if (state.editingUrl && normalizedUrl !== state.editingUrl && state.blockedSites.some(site => site.url === normalizedUrl)) {
      set({ error: 'This site is already in the blocked list' });
      return;
    }

    if (state.selectedDays.length === 0) {
      set({ error: 'Please select at least one day' });
      return;
    }

    const blockedSite: BlockedSite = {
      url: normalizedUrl,
      startTime: state.startTime,
      endTime: state.endTime,
      blockedDays: state.selectedDays,
      isAllDay: state.isAllDay,
    };

    let newBlockedSites: BlockedSite[];
    if (state.editingUrl) {
      newBlockedSites = state.blockedSites.map(site => 
        site.url === state.editingUrl ? blockedSite : site
      );
    } else {
      newBlockedSites = [...state.blockedSites, blockedSite];
    }

    await blockedSitesStorage.setValue(newBlockedSites);
    get().resetForm();
  },
  
  handleRemoveSite: async (url) => {
    const state = get();
    const newBlockedSites = state.blockedSites.filter((site) => site.url !== url);
    await blockedSitesStorage.setValue(newBlockedSites);
  },
  
  handleSaveMessage: async () => {
    const state = get();
    await disciplineMessageStorage.setValue(state.disciplineMessage);
    set({ messageSaved: true });
    setTimeout(() => set({ messageSaved: false }), 2000);
  },
}));

// Utility functions that don't need to be in the store
export const formatTimeDisplay = (time: string): string => {
  const [hour, minute] = time.split(':').map(Number);
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  const amPm = hour < 12 ? 'AM' : 'PM';
  return `${displayHour}:${minute.toString().padStart(2, '0')} ${amPm}`;
};

export const formatDaysDisplay = (days: number[]): string => {
  if (!days || days.length === 0) return 'No days';
  if (days.length === 7) return 'Every day';
  
  const sortedDays = [...days].sort((a, b) => a - b);
  return sortedDays.map(d => DAYS_OF_WEEK.find(day => day.value === d)?.label).join(', ');
};

export const getSelectedDaysText = (selectedDays: number[]): string => {
  if (selectedDays.length === 0) return 'Select days';
  if (selectedDays.length === 7) return 'Every day';
  if (selectedDays.length <= 3) {
    const sortedDays = [...selectedDays].sort((a, b) => a - b);
    return sortedDays.map(d => DAYS_OF_WEEK.find(day => day.value === d)?.label).join(', ');
  }
  return `${selectedDays.length} days selected`;
};
