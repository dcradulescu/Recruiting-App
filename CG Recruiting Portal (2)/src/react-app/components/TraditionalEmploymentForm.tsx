import React, { useState, useEffect } from 'react';
import { ApplicantInfo } from '@/shared/types';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import {
  EmploymentFormData,
  INITIAL_FORM_DATA,
  PersonalInfoSection,
  AddressSection,
  EmergencyContactSection,
  EducationSection,
  DocumentsSection,
  SkillsSection,
  WorkHistorySection,
  BackgroundSection,
  PreferencesSection
} from './EmploymentFormFields';
import { SignaturePad } from './SignaturePad';

interface TraditionalEmploymentFormProps {
  applicant: ApplicantInfo;
  onFinish?: () => void;
}

export const TraditionalEmploymentForm: React.FC<TraditionalEmploymentFormProps> = ({
  applicant,
  onFinish
}) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<EmploymentFormData>({
    ...INITIAL_FORM_DATA,
    firstName: applicant.firstName,
    lastName: applicant.lastName,
    email: applicant.email,
    cellPhone: applicant.phone,
    recruiterEmail: ''
  });
  const [signature, setSignature] = useState<string>('');

  // Load default recruiter email from settings
  useEffect(() => {
    const urlRecruiter = new URLSearchParams(window.location.search).get('recruiter');
    if (urlRecruiter) {
      setData(prev => ({ ...prev, recruiterEmail: urlRecruiter }));
    } else {
      fetch('/api/system-settings/default_recruiter_email')
        .then(res => res.json())
        .then(result => {
          if (result.setting?.setting_value) {
            setData(prev => ({ ...prev, recruiterEmail: result.setting.setting_value }));
          }
        })
        .catch(err => console.error('Failed to load default recruiter email:', err));
    }
  }, []);

  const handleChange = (field: keyof EmploymentFormData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!signature) {
      alert("Please sign the application before submitting.");
      return;
    }

    try {
      const response = await fetch('/api/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          signature,
          applicationMode: 'traditional',
          submittedAt: new Date().toISOString()
        })
      });

      if (response.ok) {
        if (onFinish) onFinish();
      } else {
        alert('Error submitting application. Please try again.');
      }
    } catch (error) {
      console.error('Submission error:', error);
      alert('Error submitting application. Please try again.');
    }
  };

  const sections = [
    { title: 'Getting to Know You', component: PersonalInfoSection },
    { title: 'Address & Contact', component: AddressSection },
    { title: 'Emergency Contact', component: EmergencyContactSection },
    { title: 'Education & Training', component: EducationSection },
    { title: 'Required Documents', component: DocumentsSection },
    { title: 'Skills Assessment', component: SkillsSection },
    { title: 'Work History - Recent Job', component: (props: any) => <WorkHistorySection {...props} jobNumber={1} /> },
    { title: 'Work History - Previous Job', component: (props: any) => <WorkHistorySection {...props} jobNumber={2} /> },
    { title: 'Background Check', component: BackgroundSection },
    { title: 'Job Preferences', component: PreferencesSection }
  ];

  const CurrentSection = sections[step - 1].component;

  return (
    <div className="min-h-screen flex flex-col bg-background-primary">
      {/* Header */}
      <div className="bg-white border-b border-border-soft px-6 py-5 shadow-soft shrink-0">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-h1 font-semibold text-text-primary">Employment Application</h1>
          <div className="flex items-center gap-4 mt-3">
            <div className="flex-1 h-2 bg-background-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-pastel-blue to-pastel-teal transition-all duration-500"
                style={{ width: `${(step / sections.length) * 100}%` }}
              />
            </div>
            <span className="text-sm font-medium text-text-secondary">
              Step {step} of {sections.length}
            </span>
          </div>
        </div>
      </div>

      {/* Split Layout: Image (left, fixed) + Form (right, scrollable) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Fixed Image */}
        <div className="hidden lg:block w-[40%] h-full relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-br from-pastel-blue to-pastel-teal">
            <img
              src="https://019bc9be-70f3-7bdf-8ed9-1705f36f0b6a.mochausercontent.com/IMG_3284.JPG"
              alt="Caregiver helping senior"
              className="w-full h-full object-cover mix-blend-overlay opacity-30"
            />
          </div>
          <div className="absolute inset-0 flex items-center justify-center p-12">
            <div className="text-center space-y-6">
              <h3 className="text-4xl font-semibold leading-tight text-text-primary">
                Join Our Team of Compassionate Caregivers
              </h3>
              <p className="text-xl font-normal text-text-secondary">
                Make a difference in someone's life every single day
              </p>
              <div className="pt-8 space-y-4">
                <div className="bg-white/90 backdrop-blur-sm rounded-card p-6 border border-border-soft shadow-soft">
                  <p className="font-semibold text-lg text-text-primary">Flexible Schedules</p>
                  <p className="text-text-secondary text-sm mt-1">Choose shifts that work for you</p>
                </div>
                <div className="bg-white/90 backdrop-blur-sm rounded-card p-6 border border-border-soft shadow-soft">
                  <p className="font-semibold text-lg text-text-primary">Competitive Pay</p>
                  <p className="text-text-secondary text-sm mt-1">Starting at $15-22/hour</p>
                </div>
                <div className="bg-white/90 backdrop-blur-sm rounded-card p-6 border border-border-soft shadow-soft">
                  <p className="font-semibold text-lg text-text-primary">Ongoing Training</p>
                  <p className="text-text-secondary text-sm mt-1">Professional development support</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Scrollable Form */}
        <div className="flex-1 overflow-y-auto bg-background-primary">
          <div className="max-w-2xl mx-auto px-6 py-8">
            {step < sections.length && (
              <div className="animate-in slide-in-from-left-8 fade-in duration-500">
                <div className="mb-6">
                  <h2 className="text-h1 font-semibold text-text-primary mb-2">
                    {sections[step - 1].title}
                  </h2>
                  <div className="h-1 w-16 bg-gradient-to-r from-pastel-blue to-pastel-teal rounded-full"></div>
                </div>

                <div className="bg-white p-8 rounded-card shadow-soft border border-border-soft">
                  <CurrentSection data={data} onChange={handleChange} />
                </div>
              </div>
            )}

            {step === sections.length && (
              <div className="animate-in slide-in-from-left-8 fade-in duration-500">
                <div className="mb-6">
                  <h2 className="text-h1 font-semibold text-text-primary mb-2">
                    Review & Sign
                  </h2>
                  <p className="text-text-secondary font-normal">
                    Please review your application and sign below
                  </p>
                </div>

                <div className="bg-white p-8 rounded-card shadow-soft border border-border-soft">
                  <h3 className="text-lg font-semibold text-text-primary uppercase tracking-wide pb-4 border-b border-border-soft flex items-center gap-3 mb-6">
                    Authorization Signature
                    <span className="px-3 py-1 bg-error text-text-primary text-xs rounded-button font-semibold uppercase tracking-wider">
                      Required
                    </span>
                  </h3>

                  <SignaturePad
                    onSign={(sig) => setSignature(sig)}
                    value={signature}
                  />

                  <div className="mt-6 p-4 bg-background-secondary rounded-panel text-sm text-text-secondary">
                    <p className="font-normal leading-relaxed">
                      By signing above, I certify that all information provided in this application is true and complete to the best of my knowledge.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation inside scrollable area */}
            <div className="mt-8 mb-4 flex justify-between items-center gap-4">
              <button
                onClick={() => setStep(s => Math.max(1, s - 1))}
                disabled={step === 1}
                className="
                  flex items-center gap-2 px-6 py-3 rounded-button
                  font-medium text-text-secondary
                  bg-background-secondary hover:bg-border-soft
                  disabled:opacity-30 disabled:hover:bg-background-secondary
                  transition-all duration-300
                  border border-border-soft
                "
              >
                <ChevronLeft className="w-5 h-5" />
                Back
              </button>

              {step < sections.length ? (
                <button
                  onClick={() => setStep(s => s + 1)}
                  className="
                    flex items-center gap-2 px-8 py-4
                    bg-pastel-blue hover:bg-pastel-teal
                    text-text-primary rounded-button font-semibold
                    shadow-soft hover:shadow-hover
                    transition-all duration-300
                    border border-border-soft
                  "
                >
                  Next Section
                  <ChevronRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!signature}
                  className={`
                    px-10 py-4 rounded-button font-semibold
                    transition-all duration-300
                    ${signature
                      ? 'bg-pastel-blue hover:bg-pastel-teal text-text-primary shadow-soft hover:shadow-hover border border-border-soft'
                      : 'bg-background-secondary text-text-muted cursor-not-allowed border border-border-soft'
                    }
                  `}
                >
                  Submit Application
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
