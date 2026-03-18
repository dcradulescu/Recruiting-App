import { useState, useEffect, useCallback } from 'react';
import { X, ChevronRight, ChevronLeft, Sparkles, CheckCircle } from 'lucide-react';

export interface TourStep {
  target: string; // CSS selector for the element to highlight
  title: string;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

interface OnboardingTourProps {
  tourId: string;
  steps: TourStep[];
  onComplete?: () => void;
  onSkip?: () => void;
}

export default function OnboardingTour({ tourId, steps, onComplete, onSkip }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });

  // Check if tour was already completed
  useEffect(() => {
    const completedTours = JSON.parse(localStorage.getItem('completedTours') || '[]');
    if (!completedTours.includes(tourId)) {
      setIsVisible(true);
    }
  }, [tourId]);

  const updateHighlight = useCallback(() => {
    if (!isVisible || !steps[currentStep]) return;
    
    const element = document.querySelector(steps[currentStep].target);
    if (element) {
      const rect = element.getBoundingClientRect();
      setHighlightRect(rect);
      
      // Calculate tooltip position
      const position = steps[currentStep].position || 'bottom';
      let top = 0;
      let left = 0;
      
      switch (position) {
        case 'top':
          top = rect.top - 180;
          left = rect.left + rect.width / 2 - 160;
          break;
        case 'bottom':
          top = rect.bottom + 20;
          left = rect.left + rect.width / 2 - 160;
          break;
        case 'left':
          top = rect.top + rect.height / 2 - 80;
          left = rect.left - 340;
          break;
        case 'right':
          top = rect.top + rect.height / 2 - 80;
          left = rect.right + 20;
          break;
      }
      
      // Keep on screen
      if (left < 20) left = 20;
      if (left > window.innerWidth - 340) left = window.innerWidth - 340;
      if (top < 20) top = 20;
      if (top > window.innerHeight - 200) top = window.innerHeight - 200;
      
      setTooltipPosition({ top, left });
    }
  }, [currentStep, isVisible, steps]);

  useEffect(() => {
    updateHighlight();
    window.addEventListener('resize', updateHighlight);
    window.addEventListener('scroll', updateHighlight);
    
    return () => {
      window.removeEventListener('resize', updateHighlight);
      window.removeEventListener('scroll', updateHighlight);
    };
  }, [updateHighlight]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    const completedTours = JSON.parse(localStorage.getItem('completedTours') || '[]');
    localStorage.setItem('completedTours', JSON.stringify([...completedTours, tourId]));
    setIsVisible(false);
    onComplete?.();
  };

  const handleSkip = () => {
    const completedTours = JSON.parse(localStorage.getItem('completedTours') || '[]');
    localStorage.setItem('completedTours', JSON.stringify([...completedTours, tourId]));
    setIsVisible(false);
    onSkip?.();
  };

  if (!isVisible || !steps[currentStep]) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 z-[9998] pointer-events-none">
        <svg className="w-full h-full">
          <defs>
            <mask id="tour-mask">
              <rect width="100%" height="100%" fill="white" />
              {highlightRect && (
                <rect
                  x={highlightRect.left - 8}
                  y={highlightRect.top - 8}
                  width={highlightRect.width + 16}
                  height={highlightRect.height + 16}
                  rx="8"
                  fill="black"
                />
              )}
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="rgba(0, 0, 0, 0.75)"
            mask="url(#tour-mask)"
          />
        </svg>
      </div>

      {/* Highlight border */}
      {highlightRect && (
        <div
          className="fixed z-[9999] pointer-events-none rounded-lg ring-4 ring-purple-500 ring-offset-4 ring-offset-transparent"
          style={{
            top: highlightRect.top - 8,
            left: highlightRect.left - 8,
            width: highlightRect.width + 16,
            height: highlightRect.height + 16,
          }}
        >
          <div className="absolute inset-0 rounded-lg animate-pulse bg-purple-500/20" />
        </div>
      )}

      {/* Tooltip */}
      <div
        className="fixed z-[10000] w-80 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
        }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-white" />
            <span className="text-white font-medium text-sm">
              Step {currentStep + 1} of {steps.length}
            </span>
          </div>
          <button
            onClick={handleSkip}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {steps[currentStep].title}
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            {steps[currentStep].content}
          </p>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5 pb-3">
          {steps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStep(idx)}
              className={`w-2 h-2 rounded-full transition-all ${
                idx === currentStep
                  ? 'bg-purple-600 w-6'
                  : idx < currentStep
                  ? 'bg-purple-300'
                  : 'bg-gray-300'
              }`}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="px-4 pb-4 flex items-center justify-between">
          <button
            onClick={handleSkip}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                onClick={handlePrev}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              className="flex items-center gap-1 px-4 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              {currentStep === steps.length - 1 ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Finish
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// Hook to reset tours (useful for testing)
export function useResetTours() {
  return () => {
    localStorage.removeItem('completedTours');
    window.location.reload();
  };
}

// Predefined tours for each portal
export const adminTourSteps: TourStep[] = [
  {
    target: '[data-tour="admin-stats"]',
    title: 'Dashboard Overview',
    content: 'View key metrics at a glance including total candidates, active recruiters, and conversion rates.',
    position: 'bottom',
  },
  {
    target: '[data-tour="admin-activity"]',
    title: 'Activity Feed',
    content: 'Monitor all system activity in real-time. See candidate movements, recruiter actions, and system events.',
    position: 'left',
  },
  {
    target: '[data-tour="admin-nav"]',
    title: 'Navigation Menu',
    content: 'Access all admin features including Settings, Analytics, Integrations, and Data Export tools.',
    position: 'right',
  },
  {
    target: '[data-tour="admin-actions"]',
    title: 'Quick Actions',
    content: 'Perform common tasks quickly like adding users, generating reports, or configuring system settings.',
    position: 'bottom',
  },
];

export const recruiterTourSteps: TourStep[] = [
  {
    target: '[data-tour="recruiter-kpis"]',
    title: 'Your Performance',
    content: 'Track your key performance indicators including candidates processed, interviews scheduled, and hires made.',
    position: 'bottom',
  },
  {
    target: '[data-tour="recruiter-pipeline"]',
    title: 'Candidate Pipeline',
    content: 'View and manage candidates through each stage of the hiring process. Drag and drop to move candidates.',
    position: 'bottom',
  },
  {
    target: '[data-tour="recruiter-tasks"]',
    title: 'Tasks & Reminders',
    content: 'Stay on top of follow-ups, interviews, and other time-sensitive activities.',
    position: 'left',
  },
  {
    target: '[data-tour="recruiter-search"]',
    title: 'Quick Search',
    content: 'Find any candidate instantly by name, email, phone, or status.',
    position: 'bottom',
  },
];

export const candidateTourSteps: TourStep[] = [
  {
    target: '[data-tour="candidate-progress"]',
    title: 'Your Progress',
    content: 'Track where you are in the application process. Complete each step to move forward.',
    position: 'bottom',
  },
  {
    target: '[data-tour="candidate-next-steps"]',
    title: 'Next Steps',
    content: 'See what actions you need to take next and any pending requirements.',
    position: 'bottom',
  },
  {
    target: '[data-tour="candidate-documents"]',
    title: 'Documents',
    content: 'Upload required documents like certifications, ID, and complete necessary forms.',
    position: 'right',
  },
  {
    target: '[data-tour="candidate-messages"]',
    title: 'Messages',
    content: 'Communicate directly with your recruiter and receive important updates.',
    position: 'left',
  },
];
