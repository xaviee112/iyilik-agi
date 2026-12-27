import { createContext, useContext, useEffect, useState } from 'react';

export type FontSizeScale = 'normal' | 'large' | 'xlarge';

interface AccessibilitySettings {
  fontSize: FontSizeScale;
  highContrast: boolean;
}

interface AccessibilityContextValue {
  fontSize: FontSizeScale;
  highContrast: boolean;
  setFontSize: (scale: FontSizeScale) => void;
  setHighContrast: (enabled: boolean) => void;
  resetAccessibility: () => void;
}

const STORAGE_KEY = 'iyilik_agi_accessibility_v1';

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontSize: 'normal',
  highContrast: false,
};

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

function loadStoredSettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const fontSize: FontSizeScale =
      parsed?.fontSize === 'large' || parsed?.fontSize === 'xlarge' || parsed?.fontSize === 'normal'
        ? parsed.fontSize
        : 'normal';
    const highContrast = Boolean(parsed?.highContrast);
    return { fontSize, highContrast };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => loadStoredSettings());

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('a11y-font-large', 'a11y-font-xlarge', 'a11y-high-contrast', 'high-contrast');

    if (settings.fontSize === 'large') {
      root.classList.add('a11y-font-large');
    } else if (settings.fontSize === 'xlarge') {
      root.classList.add('a11y-font-xlarge');
    }

    if (settings.highContrast) {
      root.classList.add('high-contrast');
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  const value: AccessibilityContextValue = {
    fontSize: settings.fontSize,
    highContrast: settings.highContrast,
    setFontSize: (fontSize) => setSettings((prev) => ({ ...prev, fontSize })),
    setHighContrast: (highContrast) => setSettings((prev) => ({ ...prev, highContrast })),
    resetAccessibility: () => setSettings(DEFAULT_SETTINGS),
  };

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return ctx;
}
