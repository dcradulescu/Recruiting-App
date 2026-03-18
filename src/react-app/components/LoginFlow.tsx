import React, { useState } from 'react';
import { ValidatedInput } from './ValidatedInput';
import { validateEmail, validatePhone, formatPhone, validateName } from '@/react-app/utils/validation';
import { ApplicantInfo } from '@/shared/types';
import { Heart, ArrowRight, AlertTriangle } from 'lucide-react';

interface LoginFlowProps {
  onComplete: (applicant: ApplicantInfo) => void;
}

/**
 * Enhanced login/registration flow with validation
 */
export const LoginFlow: React.FC<LoginFlowProps> = ({ onComplete }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Development mode auto-fill
  const isDevelopment = import.meta.env.DEV;
  
  const handleAutoFill = () => {
    setFormData({
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@example.com',
      phone: '(864) 555-0123'
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      phone: true
    });
    
    const newErrors: Record<string, string> = {};
    
    // Validate all fields
    const firstNameValidation = validateName(formData.firstName, 'First name');
    if (!firstNameValidation.isValid) newErrors.firstName = firstNameValidation.message || 'Invalid first name';
    
    const lastNameValidation = validateName(formData.lastName, 'Last name');
    if (!lastNameValidation.isValid) newErrors.lastName = lastNameValidation.message || 'Invalid last name';
    
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.isValid) newErrors.email = emailValidation.message || 'Invalid email';
    
    const phoneValidation = validatePhone(formData.phone);
    if (!phoneValidation.isValid) newErrors.phone = phoneValidation.message || 'Invalid phone';
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      // Scroll to first error
      const firstErrorField = Object.keys(newErrors)[0];
      const element = document.querySelector(`[name="${firstErrorField}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const applicant: ApplicantInfo = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formatPhone(formData.phone),
      name: `${formData.firstName.trim()} ${formData.lastName.trim()}`
    };

    onComplete(applicant);
  };
  
  const handleFieldBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const isFormValid = 
    formData.firstName.trim() &&
    formData.lastName.trim() &&
    validateEmail(formData.email).isValid &&
    validatePhone(formData.phone).isValid &&
    validateName(formData.firstName).isValid &&
    validateName(formData.lastName).isValid;
    
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-va-blue via-va-green to-va-blue flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* Development Mode Banner */}
      {isDevelopment && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full shadow-2xl border-2 border-white/50">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span className="text-sm font-black text-white uppercase tracking-wider">
              Development Mode
            </span>
            <button
              onClick={handleAutoFill}
              className="px-4 py-1.5 bg-white text-orange-600 rounded-full text-xs font-black uppercase tracking-wider hover:scale-105 transition-transform shadow-lg"
            >
              Auto-Fill Form
            </button>
          </div>
        </div>
      )}
      
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-300/10 rounded-full blur-3xl animate-pulse animation-delay-2000" />
      </div>

      <div className="w-full max-w-md relative">
        
        {/* Logo/Brand */}
        <div className="text-center mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/20 backdrop-blur-sm rounded-full border border-white/30 mb-6">
            <Heart className="w-6 h-6 text-white" />
            <span className="text-2xl font-black text-white">
              Visiting Angels
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">
            Let's Get Started
          </h1>
          <p className="text-blue-100 font-medium text-lg">
            Tell us a bit about yourself
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-[32px] shadow-2xl p-8 md:p-10 animate-in fade-in slide-in-from-bottom-8 duration-700 animation-delay-300">
          
          {/* Error Summary */}
          {hasErrors && touched.firstName && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl animate-in slide-in-from-top-4 duration-300">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-black text-red-700 text-sm mb-1">
                    Please fix the following errors:
                  </h3>
                  <ul className="text-xs font-bold text-red-600 space-y-1">
                    {Object.entries(errors).map(([field, message]) => (
                      <li key={field}>• {message}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-2 gap-4">
              <ValidatedInput
                label="First Name"
                value={formData.firstName}
                onChange={(v) => setFormData(prev => ({ ...prev, firstName: v }))}
                onBlur={() => handleFieldBlur('firstName')}
                validate={(v) => validateName(v, 'First name')}
                placeholder="John"
                required
                autoComplete="given-name"
                name="firstName"
              />
              
              <ValidatedInput
                label="Last Name"
                value={formData.lastName}
                onChange={(v) => setFormData(prev => ({ ...prev, lastName: v }))}
                onBlur={() => handleFieldBlur('lastName')}
                validate={(v) => validateName(v, 'Last name')}
                placeholder="Doe"
                required
                autoComplete="family-name"
                name="lastName"
              />
            </div>

            <ValidatedInput
              label="Email Address"
              value={formData.email}
              onChange={(v) => setFormData(prev => ({ ...prev, email: v }))}
              onBlur={() => handleFieldBlur('email')}
              validate={validateEmail}
              type="email"
              placeholder="john.doe@example.com"
              required
              autoComplete="email"
              tooltip="We'll use this to save your progress and send updates"
              name="email"
            />

            <ValidatedInput
              label="Phone Number"
              value={formData.phone}
              onChange={(v) => setFormData(prev => ({ ...prev, phone: v }))}
              onBlur={() => handleFieldBlur('phone')}
              validate={validatePhone}
              format={formatPhone}
              type="tel"
              placeholder="(555) 123-4567"
              required
              autoComplete="tel"
              tooltip="We'll call you to schedule interviews"
              name="phone"
            />

            <div className="pt-4">
              <button
                type="submit"
                disabled={!isFormValid}
                className={`
                  w-full py-5 rounded-2xl font-black uppercase tracking-wider text-lg
                  flex items-center justify-center gap-3
                  transition-all duration-300
                  ${isFormValid
                    ? 'bg-gradient-to-r from-va-blue to-va-green text-white shadow-xl hover:shadow-2xl hover:scale-105'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }
                `}
              >
                <span>Continue</span>
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-start gap-3 text-xs text-slate-500">
                <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <p className="leading-relaxed">
                  Your information is <strong>securely stored</strong> on your device. We'll automatically save your progress as you complete the application.
                </p>
              </div>
            </div>
          </form>
        </div>

        {/* Trust badges */}
        <div className="mt-8 flex items-center justify-center gap-6 text-white/60 text-sm animate-in fade-in duration-700 animation-delay-600">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">Secure</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">15 min</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="font-medium">Trusted</span>
          </div>
        </div>
      </div>

      <style>{`
        .animation-delay-300 {
          animation-delay: 300ms;
        }
        .animation-delay-600 {
          animation-delay: 600ms;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
};
