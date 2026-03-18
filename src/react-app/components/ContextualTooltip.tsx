import { useState, useRef, useEffect } from 'react';
import { HelpCircle, Info, Lightbulb, BookOpen, Video, ExternalLink, X } from 'lucide-react';

type TooltipVariant = 'help' | 'info' | 'tip' | 'learn';

interface ContextualTooltipProps {
  title: string;
  content: string;
  variant?: TooltipVariant;
  steps?: string[];
  learnMoreUrl?: string;
  videoId?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  inline?: boolean;
  children?: React.ReactNode;
}

const variantConfig = {
  help: {
    icon: HelpCircle,
    color: 'blue',
    bgColor: 'from-blue-600 to-blue-700',
  },
  info: {
    icon: Info,
    color: 'slate',
    bgColor: 'from-slate-600 to-slate-700',
  },
  tip: {
    icon: Lightbulb,
    color: 'amber',
    bgColor: 'from-amber-500 to-amber-600',
  },
  learn: {
    icon: BookOpen,
    color: 'purple',
    bgColor: 'from-purple-600 to-purple-700',
  },
};

export default function ContextualTooltip({
  title,
  content,
  variant = 'help',
  steps,
  learnMoreUrl,
  videoId,
  position = 'top',
  inline = false,
  children,
}: ContextualTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  
  const config = variantConfig[variant];
  const Icon = config.icon;

  useEffect(() => {
    if (isOpen && triggerRef.current && tooltipRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      
      let top = 0;
      let left = 0;
      
      switch (position) {
        case 'top':
          top = triggerRect.top - tooltipRect.height - 12;
          left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
          break;
        case 'bottom':
          top = triggerRect.bottom + 12;
          left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
          break;
        case 'left':
          top = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
          left = triggerRect.left - tooltipRect.width - 12;
          break;
        case 'right':
          top = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
          left = triggerRect.right + 12;
          break;
      }
      
      // Keep on screen
      const padding = 16;
      if (left < padding) left = padding;
      if (left + tooltipRect.width > window.innerWidth - padding) {
        left = window.innerWidth - tooltipRect.width - padding;
      }
      if (top < padding) top = padding;
      if (top + tooltipRect.height > window.innerHeight - padding) {
        top = window.innerHeight - tooltipRect.height - padding;
      }
      
      setCoords({ top, left });
    }
  }, [isOpen, position]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  return (
    <>
      {inline && children ? (
        <span className="inline-flex items-center gap-1">
          {children}
          <button
            ref={triggerRef}
            onClick={() => setIsOpen(!isOpen)}
            className={`inline-flex items-center justify-center w-4 h-4 text-${config.color}-400 hover:text-${config.color}-300 transition-colors`}
          >
            <Icon className="w-4 h-4" />
          </button>
        </span>
      ) : (
        <button
          ref={triggerRef}
          onClick={() => setIsOpen(!isOpen)}
          className={`inline-flex items-center justify-center w-5 h-5 text-${config.color}-400 hover:text-${config.color}-300 transition-colors`}
        >
          <Icon className="w-5 h-5" />
        </button>
      )}

      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-[100]" onClick={() => setIsOpen(false)} />
          
          {/* Tooltip */}
          <div
            ref={tooltipRef}
            className="fixed z-[101] w-80 bg-slate-800 rounded-xl shadow-2xl border border-slate-700 overflow-hidden"
            style={{ top: coords.top, left: coords.left }}
          >
            {/* Header */}
            <div className={`bg-gradient-to-r ${config.bgColor} px-4 py-3 flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <Icon className="w-5 h-5 text-white" />
                <span className="font-semibold text-white">{title}</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/70 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            {/* Content */}
            <div className="p-4">
              <p className="text-sm text-slate-300 leading-relaxed">{content}</p>
              
              {steps && steps.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Steps:</p>
                  <ol className="space-y-2">
                    {steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                        <span className={`flex-shrink-0 w-5 h-5 rounded-full bg-${config.color}-500/20 text-${config.color}-400 flex items-center justify-center text-xs font-medium`}>
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              
              {videoId && (
                <div className="mt-4">
                  <button className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors">
                    <Video className="w-4 h-4" />
                    Watch video tutorial
                  </button>
                </div>
              )}
              
              {learnMoreUrl && (
                <div className="mt-4 pt-3 border-t border-slate-700">
                  <a
                    href={learnMoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Learn more
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

// Pre-defined tooltip content for common features
export const tooltipContent = {
  // Admin tooltips
  candidateStatus: {
    title: 'Candidate Status',
    content: 'Candidates move through stages from New Lead to Hired. Each status change triggers automated actions and notifications.',
    steps: [
      'New leads enter the pipeline',
      'Recruiters qualify and schedule interviews',
      'Background checks are processed',
      'Offers are extended to qualified candidates',
      'Hired candidates begin onboarding',
    ],
  },
  backgroundCheck: {
    title: 'Background Checks',
    content: 'We integrate with multiple background check providers. Results typically take 1-3 business days.',
    steps: [
      'Select the check type needed',
      'Candidate receives consent form',
      'Check is submitted to provider',
      'Results are reviewed and attached to profile',
    ],
  },
  bulkActions: {
    title: 'Bulk Actions',
    content: 'Select multiple candidates to perform actions in bulk. This saves time when processing similar candidates.',
    steps: [
      'Check the boxes next to candidates',
      'Click the action button that appears',
      'Confirm your selection',
      'Action applies to all selected',
    ],
  },
  
  // Recruiter tooltips
  pipeline: {
    title: 'Candidate Pipeline',
    content: 'The pipeline shows candidates organized by their current stage. Drag and drop to quickly move candidates between stages.',
  },
  scheduling: {
    title: 'Interview Scheduling',
    content: 'Schedule interviews directly from the candidate profile. The candidate will receive an email invitation with calendar options.',
  },
  notes: {
    title: 'Candidate Notes',
    content: 'Add notes to track important information about candidates. Notes are visible to your team but never to candidates.',
  },
  
  // Candidate tooltips
  documentUpload: {
    title: 'Document Upload',
    content: 'Upload required documents securely. Accepted formats: PDF, JPG, PNG. Max file size: 10MB.',
    steps: [
      'Click the upload button',
      'Select your file',
      'Wait for upload to complete',
      'Your recruiter will be notified',
    ],
  },
  applicationStatus: {
    title: 'Application Status',
    content: 'Your application status shows where you are in the hiring process. Complete any pending items to move forward.',
  },
  messaging: {
    title: 'Messages',
    content: 'Use this area to communicate with your recruiter. You\'ll also receive important updates and notifications here.',
  },
};
