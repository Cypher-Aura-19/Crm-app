import { contextBridge, ipcRenderer } from 'electron';
import Store from 'electron-store';

// Initialize electron-store for secure token storage
const store = new Store({
  name: 'repair-crm-config',
  encryptionKey: 'repair-crm-secure-storage-key', // In production, use a more secure key
});

// Expose protected methods to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Token storage
  getToken: (key: 'accessToken' | 'refreshToken'): string | null => {
    return (store.get(`token.${key}`) as string) || null;
  },
  
  setToken: (key: 'accessToken' | 'refreshToken', value: string): void => {
    store.set(`token.${key}`, value);
  },
  
  removeToken: (key: 'accessToken' | 'refreshToken'): void => {
    store.delete(`token.${key}`);
  },
  
  clearTokens: (): void => {
    store.delete('token.accessToken');
    store.delete('token.refreshToken');
  },

  // Auto-login flag
  getAutoLogin: (): boolean => {
    return (store.get('autoLogin') as boolean) || false;
  },
  
  setAutoLogin: (value: boolean): void => {
    store.set('autoLogin', value);
  },

  // User preferences
  getUserPrefs: (): Record<string, any> => {
    return (store.get('userPrefs') as Record<string, any>) || {};
  },
  
  setUserPrefs: (prefs: Record<string, any>): void => {
    store.set('userPrefs', prefs);
  },
});

// Type definition for TypeScript
export type ElectronAPI = {
  getToken: (key: 'accessToken' | 'refreshToken') => string | null;
  setToken: (key: 'accessToken' | 'refreshToken', value: string) => void;
  removeToken: (key: 'accessToken' | 'refreshToken') => void;
  clearTokens: () => void;
  getAutoLogin: () => boolean;
  setAutoLogin: (value: boolean) => void;
  getUserPrefs: () => Record<string, any>;
  setUserPrefs: (prefs: Record<string, any>) => void;
};

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
