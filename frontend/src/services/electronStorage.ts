// Electron storage service for secure token storage
export const electronStorage = {
  // Check if running in Electron
  isElectron: (): boolean => {
    return typeof window !== 'undefined' && 'electronAPI' in window;
  },

  // Get token from Electron store or localStorage
  getToken: (key: 'accessToken' | 'refreshToken'): string | null => {
    if (electronStorage.isElectron() && window.electronAPI) {
      return window.electronAPI.getToken(key);
    }
    return localStorage.getItem(key);
  },

  // Set token in Electron store or localStorage
  setToken: (key: 'accessToken' | 'refreshToken', value: string): void => {
    try {
      if (electronStorage.isElectron() && window.electronAPI) {
        console.log('Using Electron storage for:', key);
        window.electronAPI.setToken(key, value);
      } else {
        console.log('Using localStorage for:', key, 'Value length:', value?.length);
        localStorage.setItem(key, value);
        // Verify it was stored
        const stored = localStorage.getItem(key);
        if (!stored || stored !== value) {
          console.error('Failed to store token in localStorage!', {
            key,
            attemptedValue: value?.substring(0, 20),
            storedValue: stored?.substring(0, 20),
          });
        } else {
          console.log('Token successfully stored in localStorage:', key);
        }
      }
    } catch (error) {
      console.error('Error storing token:', key, error);
      // Fallback to localStorage if Electron fails
      try {
        localStorage.setItem(key, value);
        console.log('Fallback to localStorage successful for:', key);
      } catch (localError) {
        console.error('Both Electron and localStorage failed for:', key, localError);
        throw new Error(`Failed to store ${key}`);
      }
    }
  },

  // Remove token from Electron store or localStorage
  removeToken: (key: 'accessToken' | 'refreshToken'): void => {
    if (electronStorage.isElectron() && window.electronAPI) {
      window.electronAPI.removeToken(key);
    } else {
      localStorage.removeItem(key);
    }
  },

  // Clear all tokens
  clearTokens: (): void => {
    if (electronStorage.isElectron() && window.electronAPI) {
      window.electronAPI.clearTokens();
    } else {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  },

  // Auto-login
  getAutoLogin: (): boolean => {
    if (electronStorage.isElectron() && window.electronAPI) {
      return window.electronAPI.getAutoLogin();
    }
    return localStorage.getItem('autoLogin') === 'true';
  },

  setAutoLogin: (value: boolean): void => {
    if (electronStorage.isElectron() && window.electronAPI) {
      window.electronAPI.setAutoLogin(value);
    } else {
      localStorage.setItem('autoLogin', value.toString());
    }
  },
};

// Extend Window interface for TypeScript
declare global {
  interface Window {
    electronAPI?: {
      getToken: (key: 'accessToken' | 'refreshToken') => string | null;
      setToken: (key: 'accessToken' | 'refreshToken', value: string) => void;
      removeToken: (key: 'accessToken' | 'refreshToken') => void;
      clearTokens: () => void;
      getAutoLogin: () => boolean;
      setAutoLogin: (value: boolean) => void;
      getUserPrefs: () => Record<string, any>;
      setUserPrefs: (prefs: Record<string, any>) => void;
    };
  }
}
