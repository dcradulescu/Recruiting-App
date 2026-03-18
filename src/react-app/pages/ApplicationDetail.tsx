import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Download, Mail, Phone, MapPin, Calendar, Briefcase, Award, Clock, DollarSign, CheckCircle, Shield } from "lucide-react";

interface ApplicationData {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  cell_phone: string;
  birth_date: string;
  current_address_1: string;
  current_city: string;
  current_state: string;
  current_zip: string;
  emergency_first_name: string;
  emergency_last_name: string;
  emergency_phone: string;
  years_experience: string;
  certification_license: string;
  caregiver_category: string;
  desired_hourly_pay: string;
  ideal_hours_per_week: string;
  desired_start_date: string;
  days_or_nights: string;
  available_weekends: number;
  application_mode: string;
  submitted_at: string;
  // Skills
  skill_ambulation: number;
  skill_bed_bath: number;
  skill_dressing: number;
  skill_feeding: number;
  skill_medication_reminders: number;
  skill_transferring: number;
  skill_diabetes: number;
  skill_stroke: number;
  skill_end_of_life: number;
  skill_vital_signs: number;
  // Work history
  last_company: string;
  last_position: string;
  last_job_duties: string;
  last_leave_reason: string;
}

export default function ApplicationDetail() {
  const { id } = useParams<{ id: string }>();
  const [application, setApplication] = useState<ApplicationData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApplication();
  }, [id]);

  const loadApplication = async () => {
    try {
      const response = await fetch(`/api/applications/${id}`);
      const data = await response.json();
      setApplication(data.application);
    } catch (error) {
      console.error("Error loading application:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/applications/${id}/export`);
      const data = await response.json();
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `application-${id}.json`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting application:", error);
      alert("Failed to export application");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading application...</p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Application not found</h2>
          <Link to="/admin/applications" className="text-blue-600 hover:text-blue-700 font-medium">
            ← Back to applications
          </Link>
        </div>
      </div>
    );
  }

  const skills = [
    { label: "Ambulation", value: application.skill_ambulation },
    { label: "Bed Bath", value: application.skill_bed_bath },
    { label: "Dressing", value: application.skill_dressing },
    { label: "Feeding", value: application.skill_feeding },
    { label: "Medication Reminders", value: application.skill_medication_reminders },
    { label: "Transferring", value: application.skill_transferring },
    { label: "Diabetes Care", value: application.skill_diabetes },
    { label: "Stroke Care", value: application.skill_stroke },
    { label: "End of Life Care", value: application.skill_end_of_life },
    { label: "Vital Signs", value: application.skill_vital_signs }
  ].filter(skill => skill.value);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin/applications" 
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {application.first_name} {application.last_name}
                </h1>
                <p className="text-sm text-slate-600">
                  Application #{id} • Submitted {new Date(application.submitted_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              onClick={handleExport}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Export
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-blue-600" />
                Contact Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoRow icon={<Mail />} label="Email" value={application.email} />
                <InfoRow icon={<Phone />} label="Phone" value={application.cell_phone} />
                <InfoRow icon={<Calendar />} label="Date of Birth" value={application.birth_date} />
                <InfoRow 
                  icon={<MapPin />} 
                  label="Address" 
                  value={`${application.current_address_1}, ${application.current_city}, ${application.current_state} ${application.current_zip}`}
                  className="md:col-span-2"
                />
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Phone className="w-5 h-5 text-red-600" />
                Emergency Contact
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoRow 
                  label="Name" 
                  value={`${application.emergency_first_name} ${application.emergency_last_name}`} 
                />
                <InfoRow label="Phone" value={application.emergency_phone} />
              </div>
            </div>

            {/* Experience & Qualifications */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-purple-600" />
                Experience & Qualifications
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <InfoRow icon={<Clock />} label="Years of Experience" value={application.years_experience} />
                <InfoRow icon={<Award />} label="Certifications" value={application.certification_license || "None"} />
                <InfoRow label="Category" value={application.caregiver_category} className="md:col-span-2" />
              </div>

              {/* Skills */}
              {skills.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-700 mb-3">Skills & Competencies</h3>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill.label}
                        className="px-3 py-1.5 bg-green-100 text-green-700 text-xs font-bold rounded-lg flex items-center gap-1"
                      >
                        <CheckCircle className="w-3 h-3" />
                        {skill.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Work History */}
            {application.last_company && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-orange-600" />
                  Recent Work History
                </h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-slate-900">{application.last_position}</h3>
                      <span className="text-sm text-slate-600">{application.last_company}</span>
                    </div>
                    {application.last_job_duties && (
                      <p className="text-sm text-slate-700 mb-2">{application.last_job_duties}</p>
                    )}
                    {application.last_leave_reason && (
                      <p className="text-xs text-slate-500">
                        <strong>Reason for leaving:</strong> {application.last_leave_reason}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Preferences & Status */}
          <div className="space-y-6">
            {/* Application Status */}
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
              <div className="text-sm font-bold opacity-90 mb-2">Application Mode</div>
              <div className="text-2xl font-black mb-4 capitalize">
                {application.application_mode.replace('_', ' ')}
              </div>
              <div className="text-sm opacity-90">
                Submitted on {new Date(application.submitted_at).toLocaleString()}
              </div>
            </div>

            {/* Preferences */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                Job Preferences
              </h2>
              <div className="space-y-3">
                <PreferenceRow label="Desired Pay" value={`$${application.desired_hourly_pay}/hour`} />
                <PreferenceRow label="Hours/Week" value={`${application.ideal_hours_per_week} hours`} />
                <PreferenceRow label="Start Date" value={application.desired_start_date} />
                <PreferenceRow label="Shift Preference" value={application.days_or_nights} />
                <PreferenceRow 
                  label="Weekends" 
                  value={application.available_weekends ? "Available" : "Not Available"}
                  valueColor={application.available_weekends ? "text-green-700" : "text-red-700"}
                />
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
              <div className="space-y-2">
                <Link
                  to={`/admin/interviews`}
                  className="w-full px-4 py-3 bg-purple-100 hover:bg-purple-200 text-purple-700 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Calendar className="w-5 h-5" />
                  Schedule Interview
                </Link>
                <Link
                  to={`/admin/background-checks`}
                  className="w-full px-4 py-3 bg-orange-100 hover:bg-orange-200 text-orange-700 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Shield className="w-5 h-5" />
                  Request Background Check
                </Link>
                <Link
                  to={`/admin/offer-letters`}
                  className="w-full px-4 py-3 bg-green-100 hover:bg-green-200 text-green-700 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Mail className="w-5 h-5" />
                  Send Offer Letter
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function InfoRow({ 
  icon, 
  label, 
  value, 
  className = "" 
}: { 
  icon?: React.ReactNode; 
  label: string; 
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex items-center gap-2 mb-1">
        {icon && <span className="text-slate-400">{icon}</span>}
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-sm font-medium text-slate-900">{value}</p>
    </div>
  );
}

function PreferenceRow({ 
  label, 
  value,
  valueColor = "text-slate-900"
}: { 
  label: string; 
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <span className={`text-sm font-bold ${valueColor}`}>{value}</span>
    </div>
  );
}
