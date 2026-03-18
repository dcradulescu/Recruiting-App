import { useState, useEffect, createContext, useContext, useCallback, useRef } from 'react';
import { Eye, Type, Volume2, VolumeX, Palette, RotateCcw, X, Settings } from 'lucide-react';

interface AccessibilitySettings {
  fontSize: 'normal' | 'large' | 'larger';
  contrast: 'normal' | 'high';
  reduceMotion: boolean;
  screenReaderMode: boolean;
  colorBlindMode: 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia';
  darkMode: boolean;
  focusHighlight: boolean;
  lineHeight: 'normal' | 'relaxed' | 'loose';
  letterSpacing: 'normal' | 'wide' | 'wider';
}

const defaultSettings: AccessibilitySettings = {
  fontSize: 'normal',
  contrast: 'normal',
  reduceMotion: false,
  screenReaderMode: false,
  colorBlindMode: 'none',
  darkMode: true,
  focusHighlight: true,
  lineHeight: 'normal',
  letterSpacing: 'normal',
};

const AccessibilityContext = createContext<{
  settings: AccessibilitySettings;
  updateSetting: <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => void;
  resetSettings: () => void;
  announce: (message: string) => void;
}>({
  settings: defaultSettings,
  updateSetting: () => {},
  resetSettings: () => {},
  announce: () => {},
});

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    const saved = localStorage.getItem('accessibilitySettings');
    if (saved) {
      try {
        return { ...defaultSettings, ...JSON.parse(saved) };
      } catch {
        return defaultSettings;
      }
    }
    return defaultSettings;
  });
  
  const announcerRef = useRef<HTMLDivElement>(null);

  // Apply settings to document
  useEffect(() => {
    const root = document.documentElement;
    
    // Font size
    const fontSizes = { normal: '16px', large: '18px', larger: '20px' };
    root.style.fontSize = fontSizes[settings.fontSize];
    
    // High contrast
    if (settings.contrast === 'high') {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }
    
    // Reduce motion
    if (settings.reduceMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
    
    // Color blind modes
    root.classList.remove('deuteranopia', 'protanopia', 'tritanopia');
    if (settings.colorBlindMode !== 'none') {
      root.classList.add(settings.colorBlindMode);
    }
    
    // Focus highlight
    if (settings.focusHighlight) {
      root.classList.add('enhanced-focus');
    } else {
      root.classList.remove('enhanced-focus');
    }
    
    // Line height
    const lineHeights = { normal: '1.5', relaxed: '1.75', loose: '2' };
    root.style.setProperty('--line-height', lineHeights[settings.lineHeight]);
    
    // Letter spacing
    const letterSpacings = { normal: '0', wide: '0.025em', wider: '0.05em' };
    root.style.setProperty('--letter-spacing', letterSpacings[settings.letterSpacing]);
    
    // Save to localStorage
    localStorage.setItem('accessibilitySettings', JSON.stringify(settings));
  }, [settings]);

  const updateSetting = useCallback(<K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(defaultSettings);
    localStorage.removeItem('accessibilitySettings');
  }, []);

  const announce = useCallback((message: string) => {
    if (announcerRef.current) {
      announcerRef.current.textContent = message;
      setTimeout(() => {
        if (announcerRef.current) {
          announcerRef.current.textContent = '';
        }
      }, 1000);
    }
  }, []);

  return (
    <AccessibilityContext.Provider value={{ settings, updateSetting, resetSettings, announce }}>
      {children}
      {/* Screen reader announcer */}
      <div
        ref={announcerRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  return useContext(AccessibilityContext);
}

// Accessibility Settings Panel
export function AccessibilityPanel({ onClose }: { onClose: () => void }) {
  const { settings, updateSetting, resetSettings, announce } = useAccessibility();

  const handleChange = <K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => {
    updateSetting(key, value);
    announce(`${key} set to ${String(value)}`);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div 
        className="bg-slate-800 rounded-2xl border border-slate-700 w-full max-w-lg max-h-[90vh] overflow-hidden"
        role="dialog"
        aria-labelledby="accessibility-title"
        aria-modal="true"
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h2 id="accessibility-title" className="text-lg font-semibold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            Accessibility Settings
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-700"
            aria-label="Close accessibility settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-4 space-y-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Font Size */}
          <div>
            <label className="flex items-center gap-2 text-white font-medium mb-3">
              <Type className="w-5 h-5 text-cyan-400" />
              Text Size
            </label>
            <div className="flex items-center gap-2">
              {(['normal', 'large', 'larger'] as const).map(size => (
                <button
                  key={size}
                  onClick={() => handleChange('fontSize', size)}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    settings.fontSize === size
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                  aria-pressed={settings.fontSize === size}
                >
                  {size === 'normal' ? 'A' : size === 'large' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>
          </div>

          {/* Line Height */}
          <div>
            <label className="flex items-center gap-2 text-white font-medium mb-3">
              Line Spacing
            </label>
            <div className="flex items-center gap-2">
              {(['normal', 'relaxed', 'loose'] as const).map(height => (
                <button
                  key={height}
                  onClick={() => handleChange('lineHeight', height)}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                    settings.lineHeight === height
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                  aria-pressed={settings.lineHeight === height}
                >
                  {height}
                </button>
              ))}
            </div>
          </div>

          {/* Contrast */}
          <div>
            <label className="flex items-center gap-2 text-white font-medium mb-3">
              <Eye className="w-5 h-5 text-cyan-400" />
              Contrast
            </label>
            <div className="flex items-center gap-2">
              {(['normal', 'high'] as const).map(contrast => (
                <button
                  key={contrast}
                  onClick={() => handleChange('contrast', contrast)}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                    settings.contrast === contrast
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                  aria-pressed={settings.contrast === contrast}
                >
                  {contrast}
                </button>
              ))}
            </div>
          </div>

          {/* Color Blind Mode */}
          <div>
            <label className="flex items-center gap-2 text-white font-medium mb-3">
              <Palette className="w-5 h-5 text-cyan-400" />
              Color Vision
            </label>
            <select
              value={settings.colorBlindMode}
              onChange={(e) => handleChange('colorBlindMode', e.target.value as AccessibilitySettings['colorBlindMode'])}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="none">Standard</option>
              <option value="deuteranopia">Deuteranopia (Green-blind)</option>
              <option value="protanopia">Protanopia (Red-blind)</option>
              <option value="tritanopia">Tritanopia (Blue-blind)</option>
            </select>
          </div>

          {/* Toggle Options */}
          <div className="space-y-3">
            {/* Reduce Motion */}
            <label className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg cursor-pointer hover:bg-slate-700 transition-colors">
              <span className="text-white">Reduce Motion</span>
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(e) => handleChange('reduceMotion', e.target.checked)}
                className="w-5 h-5 rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0"
              />
            </label>

            {/* Focus Highlight */}
            <label className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg cursor-pointer hover:bg-slate-700 transition-colors">
              <span className="text-white">Enhanced Focus Indicators</span>
              <input
                type="checkbox"
                checked={settings.focusHighlight}
                onChange={(e) => handleChange('focusHighlight', e.target.checked)}
                className="w-5 h-5 rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0"
              />
            </label>

            {/* Screen Reader Mode */}
            <label className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg cursor-pointer hover:bg-slate-700 transition-colors">
              <div className="flex items-center gap-2">
                {settings.screenReaderMode ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                <span className="text-white">Screen Reader Optimized</span>
              </div>
              <input
                type="checkbox"
                checked={settings.screenReaderMode}
                onChange={(e) => handleChange('screenReaderMode', e.target.checked)}
                className="w-5 h-5 rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0"
              />
            </label>
          </div>
        </div>

        <div className="p-4 border-t border-slate-700 flex justify-between">
          <button
            onClick={resetSettings}
            className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to Defaults
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

// Skip to main content link
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-cyan-600 focus:text-white focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400"
    >
      Skip to main content
    </a>
  );
}

// Focus trap for modals
export function FocusTrap({ children, active = true }: { children: React.ReactNode; active?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;

    const container = containerRef.current;
    if (!container) return;

    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    firstElement?.focus();

    return () => container.removeEventListener('keydown', handleKeyDown);
  }, [active]);

  return <div ref={containerRef}>{children}</div>;
}

// Visually hidden but accessible text
export function VisuallyHidden({ children }: { children: React.ReactNode }) {
  return (
    <span className="sr-only">
      {children}
    </span>
  );
}

// Loading state with screen reader announcement
export function AccessibleLoading({ message = 'Loading...' }: { message?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-2">
      <div className="animate-spin rounded-full h-5 w-5 border-2 border-cyan-500 border-t-transparent" />
      <span className="text-slate-400">{message}</span>
      <span className="sr-only">{message}</span>
    </div>
  );
}

// Progress indicator with ARIA
export function AccessibleProgress({ 
  value, 
  max = 100, 
  label 
}: { 
  value: number; 
  max?: number; 
  label: string;
}) {
  const percentage = Math.round((value / max) * 100);
  
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-slate-300">{label}</span>
        <span className="text-sm text-slate-400">{percentage}%</span>
      </div>
      <div 
        role="progressbar" 
        aria-valuenow={value} 
        aria-valuemin={0} 
        aria-valuemax={max}
        aria-label={`${label}: ${percentage}% complete`}
        className="h-2 bg-slate-700 rounded-full overflow-hidden"
      >
        <div 
          className="h-full bg-cyan-500 rounded-full transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// Accessible toggle button
export function AccessibleToggle({
  pressed,
  onToggle,
  label,
  description,
}: {
  pressed: boolean;
  onToggle: (pressed: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      aria-label={label}
      aria-describedby={description ? `${label}-desc` : undefined}
      onClick={() => onToggle(!pressed)}
      className={`
        relative inline-flex h-6 w-11 items-center rounded-full transition-colors
        focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-900
        ${pressed ? 'bg-cyan-600' : 'bg-slate-600'}
      `}
    >
      <span
        className={`
          inline-block h-4 w-4 transform rounded-full bg-white transition-transform
          ${pressed ? 'translate-x-6' : 'translate-x-1'}
        `}
      />
      {description && (
        <span id={`${label}-desc`} className="sr-only">
          {description}
        </span>
      )}
    </button>
  );
}

// Global accessibility styles to inject
export const accessibilityStyles = `
  /* Reduce motion */
  .reduce-motion * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  
  /* High contrast */
  .high-contrast {
    --tw-text-opacity: 1;
  }
  .high-contrast * {
    border-color: currentColor !important;
  }
  .high-contrast .bg-slate-800\\/50,
  .high-contrast .bg-slate-700\\/50 {
    background-color: rgb(30 41 59) !important;
  }
  
  /* Enhanced focus */
  .enhanced-focus *:focus {
    outline: 3px solid #06b6d4 !important;
    outline-offset: 2px !important;
  }
  
  /* Color blind modes */
  .deuteranopia {
    filter: url('#deuteranopia-filter');
  }
  .protanopia {
    filter: url('#protanopia-filter');
  }
  .tritanopia {
    filter: url('#tritanopia-filter');
  }
  
  /* Line height and letter spacing */
  body {
    line-height: var(--line-height, 1.5);
    letter-spacing: var(--letter-spacing, 0);
  }
  
  /* Safe area padding for mobile */
  .safe-area-pb {
    padding-bottom: env(safe-area-inset-bottom, 0);
  }
`;

// SVG filters for color blind modes
export function ColorBlindFilters() {
  return (
    <svg className="hidden" aria-hidden="true">
      <defs>
        <filter id="deuteranopia-filter">
          <feColorMatrix type="matrix" values="0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0" />
        </filter>
        <filter id="protanopia-filter">
          <feColorMatrix type="matrix" values="0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0" />
        </filter>
        <filter id="tritanopia-filter">
          <feColorMatrix type="matrix" values="0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0" />
        </filter>
      </defs>
    </svg>
  );
}
