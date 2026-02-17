import { storage } from '#imports';

export const blockedSitesStorage = storage.defineItem<string[]>('local:blockedSites', {
  fallback: [],
});

export const disciplineMessageStorage = storage.defineItem<string>('local:disciplineMessage', {
  fallback: 'This site has been blocked to help you stay focused.',
});
