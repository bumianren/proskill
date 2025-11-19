import { HistoryItem } from '../types';

const STORAGE_KEY = 'lesson_craft_history_v1';

export const getHistory = (): HistoryItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (e) {
    console.error("Failed to load history", e);
    return [];
  }
};

export const saveHistoryItem = (item: HistoryItem): HistoryItem[] => {
  const currentHistory = getHistory();
  // Check if item already exists, update it if so
  const index = currentHistory.findIndex(h => h.id === item.id);
  
  let newHistory;
  if (index >= 0) {
    newHistory = [...currentHistory];
    newHistory[index] = item;
  } else {
    // Add to beginning
    newHistory = [item, ...currentHistory];
  }

  // Limit history to last 20 items to save space
  if (newHistory.length > 20) {
    newHistory = newHistory.slice(0, 20);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  return newHistory;
};

export const deleteHistoryItem = (id: string): HistoryItem[] => {
  const currentHistory = getHistory();
  const newHistory = currentHistory.filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  return newHistory;
};

export const clearAllHistory = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};