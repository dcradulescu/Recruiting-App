import { useState } from 'react';
import { 
  User, FileCheck, Phone, Shield, CheckCircle, Briefcase,
  ArrowRight, Info, Clock, ChevronDown, ChevronUp
} from 'lucide-react';

interface ProcessStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  status?: 'completed' | 'current' | 'upcoming' | 'blocked';
  duration?: string;
  details?: string[];
  tips?: string[];
  automations?: string[];
}

interface ProcessFlowDiagramProps {
  title: string;
  description?: string;
  steps: ProcessStep[];
  orientation?: 'horizontal' | 'vertical';
  interactive?: boolean;
  showAutomations?: boolean;
}

// Pre-built process flows
export const candidateJourneySteps: ProcessStep[] = [
  {
    id: 'application',
    title: 'Application',
    description: 'Submit your initial application with basic information',
    icon: <User className="w-5 h-5" />,
    duration: '5-10 min',
    details: [
      'Fill out personal information',
      'Upload resume (optional)',
      'Answer screening questions',
      'Submit availability preferences',
    ],
    tips: [
      'Have your work history ready',
      'Be honest about your availability',
      'Double-check contact information',
    ],
  },
  {
    id: 'screening',
    title: 'Phone Screen',
    description: 'Brief call with a recruiter to discuss the opportunity',
    icon: <Phone className="w-5 h-5" />,
    duration: '15-20 min',
    details: [
      'Recruiter reviews your application',
      'Phone call scheduled within 24-48 hours',
      'Discuss experience and expectations',
      'Answer any questions you have',
    ],
    tips: [
      'Find a quiet place for the call',
      'Have questions prepared',
      'Be ready to discuss your experience',
    ],
    automations: [
      'SMS reminder 1 hour before',
      'Email confirmation sent',
    ],
  },
  {
    id: 'documents',
    title: 'Documents',
    description: 'Upload required certifications and identification',
    icon: <FileCheck className="w-5 h-5" />,
    duration: '10-15 min',
    details: [
      'Upload valid government ID',
      'Provide certifications (CNA, CPR, etc.)',
      'Complete consent forms',
      'Sign employment documents',
    ],
    tips: [
      'Ensure documents are clear and readable',
      'Check expiration dates',
      'Use PDF or image formats',
    ],
  },
  {
    id: 'background',
    title: 'Background Check',
    description: 'Standard background verification process',
    icon: <Shield className="w-5 h-5" />,
    duration: '1-3 days',
    details: [
      'Criminal background check',
      'Reference verification',
      'Employment history check',
      'Drug screening (if required)',
    ],
    automations: [
      'Automated submission to provider',
      'Real-time status updates',
      'Alert on completion',
    ],
  },
  {
    id: 'interview',
    title: 'Interview',
    description: 'In-depth interview with hiring manager',
    icon: <Briefcase className="w-5 h-5" />,
    duration: '30-45 min',
    details: [
      'Meet with office manager',
      'Discuss specific job requirements',
      'Review client matching process',
      'Tour facility (if applicable)',
    ],
    tips: [
      'Dress professionally',
      'Bring copies of documents',
      'Prepare examples from past work',
    ],
    automations: [
      'Calendar invite sent automatically',
      'Reminder sequence (1 day, 1 hour)',
    ],
  },
  {
    id: 'hired',
    title: 'Hired',
    description: 'Welcome to the team! Begin onboarding',
    icon: <CheckCircle className="w-5 h-5" />,
    duration: 'Ongoing',
    details: [
      'Receive offer letter',
      'Complete new hire paperwork',
      'Attend orientation',
      'Begin training and client matching',
    ],
    automations: [
      'Welcome email series',
      'Orientation scheduling',
      'Training module assignments',
    ],
  },
];

export const recruiterWorkflowSteps: ProcessStep[] = [
  {
    id: 'lead',
    title: 'New Lead',
    description: 'Application received and added to pipeline',
    icon: <User className="w-5 h-5" />,
    details: [
      'Application auto-imported',
      'Basic info validated',
      'Assigned to recruiter',
    ],
    automations: [
      'Instant confirmation email',
      'Slack notification',
      'Lead scoring',
    ],
  },
  {
    id: 'contact',
    title: 'Initial Contact',
    description: 'First outreach within 24 hours',
    icon: <Phone className="w-5 h-5" />,
    duration: '< 24 hours',
    details: [
      'Phone/SMS outreach',
      'Schedule phone screen',
      'Answer initial questions',
    ],
    tips: [
      'Contact within business hours',
      'Try multiple channels if no response',
      'Document all attempts',
    ],
  },
  {
    id: 'qualify',
    title: 'Qualification',
    description: 'Verify requirements and fit',
    icon: <FileCheck className="w-5 h-5" />,
    details: [
      'Confirm certifications',
      'Verify availability',
      'Assess experience level',
      'Check geographic coverage',
    ],
  },
  {
    id: 'process',
    title: 'Processing',
    description: 'Background checks and documentation',
    icon: <Shield className="w-5 h-5" />,
    duration: '2-5 days',
    details: [
      'Submit background check',
      'Collect documents',
      'Process references',
    ],
    automations: [
      'Auto-submit to background provider',
      'Document reminders',
      'Status sync',
    ],
  },
  {
    id: 'hire',
    title: 'Hire Decision',
    description: 'Final review and offer',
    icon: <CheckCircle className="w-5 h-5" />,
    details: [
      'Review all materials',
      'Get manager approval',
      'Generate offer letter',
      'Begin onboarding',
    ],
    automations: [
      'Offer letter generation',
      'System status update',
      'Onboarding trigger',
    ],
  },
];

export default function ProcessFlowDiagram({
  title,
  description,
  steps,
  orientation = 'horizontal',
  interactive = true,
  showAutomations = false,
}: ProcessFlowDiagramProps) {
  const [expandedStep, setExpandedStep] = useState<string | null>(null);
  const [hoveredStep, setHoveredStep] = useState<string | null>(null);

  const statusColors = {
    completed: 'bg-green-500 border-green-400 text-white',
    current: 'bg-purple-500 border-purple-400 text-white animate-pulse',
    upcoming: 'bg-slate-700 border-slate-600 text-slate-300',
    blocked: 'bg-red-500/50 border-red-400 text-white',
  };

  const toggleExpand = (stepId: string) => {
    if (!interactive) return;
    setExpandedStep(expandedStep === stepId ? null : stepId);
  };

  if (orientation === 'vertical') {
    return (
      <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
        {title && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white">{title}</h3>
            {description && <p className="text-sm text-slate-400 mt-1">{description}</p>}
          </div>
        )}
        
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-700" />
          
          <div className="space-y-4">
            {steps.map((step) => (
              <div key={step.id} className="relative">
                <button
                  onClick={() => toggleExpand(step.id)}
                  onMouseEnter={() => setHoveredStep(step.id)}
                  onMouseLeave={() => setHoveredStep(null)}
                  className={`w-full flex items-start gap-4 p-4 rounded-lg transition-all ${
                    interactive ? 'hover:bg-slate-700/50 cursor-pointer' : ''
                  } ${expandedStep === step.id ? 'bg-slate-700/50' : ''}`}
                >
                  {/* Step number/icon */}
                  <div className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-full border-2 ${
                    statusColors[step.status || 'upcoming']
                  }`}>
                    {step.icon}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-white">{step.title}</h4>
                      {step.duration && (
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock className="w-3 h-3" />
                          {step.duration}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 mt-0.5">{step.description}</p>
                    
                    {interactive && (
                      <div className="flex items-center gap-1 text-xs text-purple-400 mt-2">
                        {expandedStep === step.id ? (
                          <>Less details <ChevronUp className="w-3 h-3" /></>
                        ) : (
                          <>More details <ChevronDown className="w-3 h-3" /></>
                        )}
                      </div>
                    )}
                  </div>
                </button>
                
                {/* Expanded details */}
                {expandedStep === step.id && (
                  <div className="ml-16 mt-2 p-4 bg-slate-700/30 rounded-lg space-y-4">
                    {step.details && (
                      <div>
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">Steps</p>
                        <ul className="space-y-1.5">
                          {step.details.map((detail, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                              {detail}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {step.tips && (
                      <div>
                        <p className="text-xs font-medium text-amber-400 uppercase tracking-wide mb-2">Tips</p>
                        <ul className="space-y-1.5">
                          {step.tips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                              <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {showAutomations && step.automations && (
                      <div>
                        <p className="text-xs font-medium text-green-400 uppercase tracking-wide mb-2">Automations</p>
                        <ul className="space-y-1.5">
                          {step.automations.map((auto, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                              <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                              {auto}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Horizontal layout
  return (
    <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
      {title && (
        <div className="mb-6 text-center">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {description && <p className="text-sm text-slate-400 mt-1">{description}</p>}
        </div>
      )}
      
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-4">
        {steps.map((step, idx) => (
          <div key={step.id} className="flex items-center flex-shrink-0">
            {/* Step */}
            <button
              onClick={() => toggleExpand(step.id)}
              onMouseEnter={() => setHoveredStep(step.id)}
              onMouseLeave={() => setHoveredStep(null)}
              className={`relative flex flex-col items-center p-3 rounded-lg transition-all ${
                interactive ? 'hover:bg-slate-700/50 cursor-pointer' : ''
              }`}
            >
              <div className={`flex items-center justify-center w-12 h-12 rounded-full border-2 ${
                statusColors[step.status || 'upcoming']
              }`}>
                {step.icon}
              </div>
              <p className="text-sm text-white font-medium mt-2 text-center whitespace-nowrap">
                {step.title}
              </p>
              {step.duration && (
                <p className="text-xs text-slate-400 mt-0.5">{step.duration}</p>
              )}
              
              {/* Hover tooltip */}
              {hoveredStep === step.id && interactive && (
                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-64 p-3 bg-slate-700 rounded-lg shadow-xl border border-slate-600 z-10">
                  <p className="text-sm text-slate-300">{step.description}</p>
                  <p className="text-xs text-purple-400 mt-2">Click for details</p>
                </div>
              )}
            </button>
            
            {/* Arrow */}
            {idx < steps.length - 1 && (
              <ArrowRight className="w-5 h-5 text-slate-600 mx-1 flex-shrink-0" />
            )}
          </div>
        ))}
      </div>
      
      {/* Expanded details panel */}
      {expandedStep && (
        <div className="mt-4 p-4 bg-slate-700/30 rounded-lg">
          {(() => {
            const step = steps.find(s => s.id === expandedStep);
            if (!step) return null;
            
            return (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {step.details && (
                  <div>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">What happens</p>
                    <ul className="space-y-1">
                      {step.details.map((detail, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1.5" />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {step.tips && (
                  <div>
                    <p className="text-xs font-medium text-amber-400 uppercase tracking-wide mb-2">Pro tips</p>
                    <ul className="space-y-1">
                      {step.tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                          <Info className="w-4 h-4 text-amber-400 flex-shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {showAutomations && step.automations && (
                  <div>
                    <p className="text-xs font-medium text-green-400 uppercase tracking-wide mb-2">Automations</p>
                    <ul className="space-y-1">
                      {step.automations.map((auto, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                          <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                          {auto}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
