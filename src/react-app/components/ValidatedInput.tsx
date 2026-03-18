import React, { useState, useEffect } from 'react';
import { Check, AlertCircle, Info } from 'lucide-react';
import { ValidationResult } from '@/shared/types';

interface ValidatedInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  validate?: (value: string) => ValidationResult;
  format?: (value: string) => string;
  type?: 'text' | 'email' | 'tel' | 'date' | 'number';
  placeholder?: string;
  required?: boolean;
  tooltip?: string;
  autoComplete?: string;
  className?: string;
  name?: string;
}

/**
 * Enhanced input with real-time validation and formatting
 */
export const ValidatedInput: React.FC<ValidatedInputProps> = ({
  label,
  value,
  onChange,
  onBlur: onBlurProp,
  validate,
  format,
  type = 'text',
  placeholder,
  required = false,
  tooltip,
  autoComplete,
  className = '',
  name
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [validation, setValidation] = useState<ValidationResult>({ isValid: true });
  const [showTooltip, setShowTooltip] = useState(false);

  // Validate on blur or value change
  useEffect(() => {
    if (value && validate) {
      const result = validate(value);
      setValidation(result);
    }
  }, [value, validate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value;
    
    // Apply formatting if provided
    if (format) {
      newValue = format(newValue);
    }
    
    onChange(newValue);
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (validate && value) {
      const result = validate(value);
      setValidation(result);
    }
    if (onBlurProp) {
      onBlurProp();
    }
  };

  const showValidIcon = value && validation.isValid && !validation.suggestion;
  const showWarningIcon = value && validation.isValid && validation.suggestion;
  const showErrorIcon = value && !validation.isValid;

  return (
    <div className={`space-y-2 group relative ${className}`}>
      {/* Label with tooltip */}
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

      {/* Input with validation icons */}
      <div className="relative">
        <input
          type={type}
          name={name}
          value={value}
          onChange={handleChange}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`
            w-full p-4 pr-12
            bg-slate-50 border-2 rounded-xl
            font-bold text-slate-700
            outline-none
            transition-all duration-300
            ${isFocused ? 'border-[#1a5a96] bg-white shadow-lg shadow-blue-100/50 scale-[1.01]' : ''}
            ${showValidIcon ? 'border-green-400 bg-green-50/30' : ''}
            ${showErrorIcon ? 'border-red-400 bg-red-50/30' : ''}
            ${!isFocused && !value ? 'border-slate-200' : ''}
          `}
        />
        
        {/* Validation icons */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2">
          {showValidIcon && (
            <div className="relative">
              <Check className="w-5 h-5 text-green-500 animate-in zoom-in duration-300" />
              <div className="absolute inset-0 bg-green-400/20 rounded-full animate-ping" />
            </div>
          )}
          
          {showWarningIcon && (
            <AlertCircle className="w-5 h-5 text-amber-500 animate-in zoom-in duration-300" />
          )}
          
          {showErrorIcon && (
            <AlertCircle className="w-5 h-5 text-red-500 animate-in zoom-in duration-300" />
          )}
        </div>
      </div>

      {/* Validation message or suggestion */}
      {value && (validation.message || validation.suggestion) && (
        <div className={`
          flex items-start gap-2 px-3 py-2 rounded-lg text-xs font-bold
          animate-in slide-in-from-top-2 duration-200
          ${!validation.isValid ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}
        `}>
          <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
          <span>{validation.message || validation.suggestion}</span>
        </div>
      )}
    </div>
  );
};
