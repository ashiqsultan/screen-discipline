import { storage } from '#imports';

export const blockedSitesStorage = storage.defineItem<string[]>('local:blockedSites', {
  fallback: [],
});
