import React from 'react';
import { Check } from 'lucide-react';

interface SkillCheckboxProps {
  skill: string;
  selected: boolean;
  onToggle: () => void;
}

/**
 * Animated skill checkbox with hover effects
 */
export const SkillCheckbox: React.FC<SkillCheckboxProps> = ({
  skill,
  selected,
  onToggle
}) => {
  return (
    <div
      onClick={onToggle}
      className={`
        relative p-4 rounded-xl border-2 cursor-pointer
        transition-all duration-300 ease-out
        group hover:scale-105 hover:shadow-lg
        ${selected 
          ? 'bg-gradient-to-br from-[#f0f9f5] to-white border-[#319890] shadow-md' 
          : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300'
        }
      `}
    >
      <div className="flex items-center gap-3">
        {/* Checkbox */}
        <div className={`
          w-6 h-6 rounded-lg flex items-center justify-center
          transition-all duration-300
          ${selected 
            ? 'bg-[#319890] border-2 border-[#319890] scale-110' 
            : 'bg-white border-2 border-slate-300 group-hover:border-slate-400'
          }
        `}>
          {selected && (
            <Check className="w-4 h-4 text-white animate-in zoom-in duration-300" />
          )}
        </div>

        {/* Skill label */}
        <span className={`
          font-bold text-sm transition-colors
          ${selected ? 'text-[#319890]' : 'text-slate-600 group-hover:text-slate-800'}
        `}>
          {skill}
        </span>
      </div>

      {/* Shimmer effect on hover */}
      {!selected && (
        <div className="
          absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100
          bg-gradient-to-r from-transparent via-white/30 to-transparent
          -translate-x-full group-hover:translate-x-full
          transition-all duration-1000
          pointer-events-none
        " />
      )}
    </div>
  );
};
