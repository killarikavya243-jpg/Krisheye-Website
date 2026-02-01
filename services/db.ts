
import { AdvisoryResult } from "../types";

const HISTORY_KEY = 'krisheye_history';

export const db = {
  getHistory: (): AdvisoryResult[] => {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveResult: (result: AdvisoryResult) => {
    const history = db.getHistory();
    // Use findIndex to see if we're updating an existing result (like a translation)
    const existingIndex = history.findIndex(r => r.id === result.id);
    
    let updated;
    if (existingIndex > -1) {
      updated = [...history];
      updated[existingIndex] = result;
    } else {
      updated = [result, ...history].slice(0, 50); // Keep last 50
    }
    
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  }
};
