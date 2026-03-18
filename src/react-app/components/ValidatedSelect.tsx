import React, { useState } from 'react';
import { Check, ChevronDown, Info } from 'lucide-react';

interface ValidatedSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  required?: boolean;
  tooltip?: string;
  placeholder?: string;
  className?: string;
}

/**
 * Enhanced select dropdown with validation
 */
export const ValidatedSelect: React.FC<ValidatedSelectProps> = ({
  label,
  value,
  onChange,
  options,
  required = false,
  tooltip,
  placeholder = 'Select...',
  className = ''
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className={`space-y-2 group relative ${className}`}>
      <div className="flex items-center gap-2">
        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
          {label}
          {required && <span className="text-red-400">*</span>}
        </label>
        
        {tooltip && (
          <div 
            className="relative"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center cursor-help hover:bg-blue-600 transition-colors">
              <Info className="w-2.5 h-2.5 text-white" />
            </div>
            
            {showTooltip && (
              <div className="absolute bottom-full left-0 mb-2 w-64 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="bg-slate-800 text-white text-xs py-2 px-4 rounded-xl shadow-xl border border-slate-700 relative">
                  {tooltip}
                  <div className="absolute top-full left-6 -mt-[1px] border-4 border-transparent border-t-slate-800"></div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`
            w-full p-4 pr-12
            bg-slate-50 border-2 rounded-xl
            font-bold text-slate-700
            outline-none appearance-none cursor-pointer
            transition-all duration-300
            ${isFocused ? 'border-[#1a5a96] bg-white shadow-lg shadow-blue-100/50 scale-[1.01]' : 'border-slate-200'}
            ${value && value !== '' ? 'border-green-400 bg-green-50/30' : ''}
          `}
        >
          <option value="">{placeholder}</option>
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {/* Custom dropdown icon */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none flex items-center gap-2">
          {value && value !== '' && (
            <Check className="w-4 h-4 text-green-500" />
          )}
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isFocused ? 'rotate-180' : ''}`} />
        </div>
      </div>
    </div>
  );
};
