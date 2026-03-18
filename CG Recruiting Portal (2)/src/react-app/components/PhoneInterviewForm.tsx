import React, { useState } from 'react';
import { ApplicantInfo } from '@/shared/types';

interface PhoneInterviewFormProps {
  applicant: ApplicantInfo;
  onFinish: () => void;
  onBack: () => void;
}

export const PhoneInterviewForm: React.FC<PhoneInterviewFormProps> = ({
  applicant,
  onFinish,
  onBack
}) => {
  const [requestStatus, setRequestStatus] = useState<'idle' | 'requesting' | 'calling' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [showContactForm, setShowContactForm] = useState(true);
  const [contactInfo, setContactInfo] = useState({
    firstName: applicant.firstName,
    lastName: applicant.lastName,
    email: applicant.email,
    phoneNumber: applicant.phone
  });

  const handleRequestCall = async () => {
    if (!contactInfo.firstName || !contactInfo.lastName || !contactInfo.email || !contactInfo.phoneNumber) {
      setErrorMessage('Please fill in all fields');
      return;
    }

    setRequestStatus('requesting');
    setErrorMessage('');

    try {
      const response = await fetch('/api/phone-interview/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactInfo)
      });

      const data = await response.json();

      if (response.ok) {
        // Call initiated successfully
        setRequestStatus('calling');
        setShowContactForm(false);
      } else {
        setErrorMessage(data.error || 'Failed to request call. Please try again.');
        setRequestStatus('error');
      }
    } catch (error) {
      console.error('Request call error:', error);
      setErrorMessage('Network error. Please check your connection and try again.');
      setRequestStatus('error');
    }
  };



  if (showContactForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-2">
              Phone Interview
            </h2>
            <p className="text-slate-600 font-medium">
              Sarah will call you back in just a moment to conduct your interview
            </p>
          </div>

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm font-medium">{errorMessage}</p>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                First Name
              </label>
              <input
                type="text"
                value={contactInfo.firstName}
                onChange={(e) => setContactInfo(prev => ({ ...prev, firstName: e.target.value }))}
                className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 focus:border-purple-500 focus:outline-none font-medium"
                placeholder="John"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Last Name
              </label>
              <input
                type="text"
                value={contactInfo.lastName}
                onChange={(e) => setContactInfo(prev => ({ ...prev, lastName: e.target.value }))}
                className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 focus:border-purple-500 focus:outline-none font-medium"
                placeholder="Smith"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={contactInfo.email}
                onChange={(e) => setContactInfo(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 focus:border-purple-500 focus:outline-none font-medium"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={contactInfo.phoneNumber}
                onChange={(e) => setContactInfo(prev => ({ ...prev, phoneNumber: e.target.value }))}
                className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 focus:border-purple-500 focus:outline-none font-medium"
                placeholder="(843) 555-0123"
              />
            </div>
          </div>

          <button
            onClick={handleRequestCall}
            disabled={requestStatus === 'requesting'}
            className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          >
            {requestStatus === 'requesting' ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Requesting Call...
              </span>
            ) : (
              'Call Me Now'
            )}
          </button>

          <button
            onClick={onBack}
            className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 px-6 rounded-lg transition-all"
          >
            Back to Application Options
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </div>

          <h2 className="text-3xl font-black text-slate-900 mb-3">
            Sarah is calling you now!
          </h2>
          
          <p className="text-lg text-slate-600 font-medium mb-6">
            Please answer your phone at <span className="font-bold text-purple-600">{contactInfo.phoneNumber}</span>
          </p>

          <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6 mb-6">
            <p className="text-sm text-slate-700 font-medium leading-relaxed">
              Sarah Williams, our AI recruiting assistant, will guide you through a 10-15 minute interview. 
              She'll ask about your experience, certifications, and work preferences.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-sm text-slate-500 mb-6">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="font-medium">Call in progress...</span>
          </div>

          <button
            onClick={onFinish}
            className="text-slate-600 hover:text-slate-800 font-medium underline"
          >
            Return to home
          </button>
        </div>
      </div>
    </div>
  );
};
