import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, Mail, Phone, MapPin, Award, FileText, CheckCircle, XCircle, Edit, Save, X, User, Briefcase, Heart } from 'lucide-react';
import type { CaregiverProfile } from '../../shared/caregiver-types';

export default function CaregiverDetail() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<CaregiverProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'documents' | 'training' | 'history'>('overview');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => { if (id) fetchCaregiver(); }, [id]);

  const fetchCaregiver = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/caregivers/${id}`);
      const data = await response.json();
      setProfile(data);
    } catch (error) { console.error('Error:', error); } finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading caregiver details...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <XCircle className="w-10 h-10 text-red-500" />
          </div>
          <p className="text-xl font-bold text-gray-900">Caregiver not found</p>
          <Link to="/caregivers" className="text-rose-600 hover:text-rose-700 font-bold mt-2 inline-block">Back to Caregivers</Link>
        </div>
      </div>
    );
  }

  const caregiver = profile.caregiver;
  const currentAddress = profile.addresses.find(a => a.isCurrent);

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      applicant: 'from-amber-500 to-orange-600',
      hired: 'from-blue-500 to-indigo-600',
      active: 'from-emerald-500 to-teal-600',
      inactive: 'from-gray-500 to-slate-600',
      terminated: 'from-red-500 to-rose-600',
    };
    return styles[status] || styles.inactive;
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText, color: 'from-blue-500 to-indigo-600' },
    { id: 'skills', label: 'Skills & Certs', icon: Award, color: 'from-emerald-500 to-teal-600' },
    { id: 'documents', label: 'Documents', icon: FileText, color: 'from-purple-500 to-violet-600' },
    { id: 'training', label: 'Training', icon: CheckCircle, color: 'from-amber-500 to-orange-600' },
    { id: 'history', label: 'Employment', icon: Briefcase, color: 'from-rose-500 to-pink-600' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-rose-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/caregivers" className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-100 to-pink-100 hover:from-rose-200 hover:to-pink-200 flex items-center justify-center transition-all border-2 border-rose-300 shadow-md hover:scale-105">
              <ArrowLeft className="w-5 h-5 text-rose-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{caregiver.firstName} {caregiver.lastName}</h1>
                <p className="text-sm text-rose-600 font-semibold">Caregiver Profile</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Profile Header Card */}
        <div className="bg-white rounded-2xl shadow-xl border-2 border-rose-200 overflow-hidden mb-6">
          <div className="h-32 bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500"></div>
          <div className="px-8 pb-8">
            <div className="flex items-start justify-between -mt-16">
              <div className="flex items-end gap-6">
                <div className="w-32 h-32 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center text-white text-4xl font-black shadow-xl border-4 border-white">
                  {caregiver.firstName.charAt(0)}{caregiver.lastName.charAt(0)}
                </div>
                <div className="pb-4">
                  <h2 className="text-3xl font-black text-gray-900">{caregiver.firstName} {caregiver.lastName}</h2>
                  <p className="text-gray-600 mt-1 font-medium">{caregiver.email}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <span className={`px-4 py-1.5 text-sm font-bold rounded-xl text-white bg-gradient-to-r ${getStatusBadge(caregiver.status)} shadow-md`}>
                      {caregiver.status.charAt(0).toUpperCase() + caregiver.status.slice(1)}
                    </span>
                    <span className="text-sm text-gray-500 font-medium">Member since {new Date(caregiver.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-4">
                <button onClick={() => setIsEditing(!isEditing)} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all shadow-md ${isEditing ? 'bg-gradient-to-r from-gray-400 to-slate-500 text-white' : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 border-2 border-gray-200 hover:shadow-lg'}`}>
                  {isEditing ? <X className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
                  <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                </button>
                {isEditing && (
                  <button className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-all shadow-md">
                    <Save className="w-4 h-4" /><span>Save Changes</span>
                  </button>
                )}
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 pt-8 border-t-2 border-rose-100">
              {[
                { icon: Phone, label: 'Cell Phone', value: caregiver.cellPhone, sub: caregiver.homePhone ? `Home: ${caregiver.homePhone}` : null, color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
                { icon: Mail, label: 'Email Address', value: caregiver.email, color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                currentAddress ? { icon: MapPin, label: 'Address', value: `${currentAddress.city}, ${currentAddress.state} ${currentAddress.zipCode}`, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' } : null,
              ].filter(Boolean).map((item: any, idx) => (
                <div key={idx} className={`flex items-start gap-3 p-4 bg-gradient-to-r ${item.bg} rounded-xl border-2 ${item.border}`}>
                  <div className={`p-3 bg-gradient-to-br ${item.color} rounded-xl text-white shadow-md`}><item.icon className="w-5 h-5" /></div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600">{item.label}</p>
                    <p className="font-bold text-gray-900 mt-1">{item.value}</p>
                    {item.sub && <p className="text-sm text-gray-500 mt-1">{item.sub}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-xl border-2 border-rose-200 overflow-hidden">
          <div className="border-b-2 border-rose-100 px-6">
            <nav className="flex gap-2 py-4">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id as typeof activeTab)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${isActive ? `bg-gradient-to-r ${tab.color} text-white shadow-lg` : 'bg-gradient-to-r from-gray-50 to-slate-50 text-gray-600 border-2 border-gray-200 hover:shadow-md'}`}>
                    <Icon className="w-4 h-4" /><span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-md"><User className="w-4 h-4" /></div>
                    Personal Information
                  </h3>
                  <dl className="space-y-3">
                    {[
                      { label: 'Date of Birth', value: caregiver.birthDate ? new Date(caregiver.birthDate).toLocaleDateString() : null },
                      { label: 'Gender', value: caregiver.gender },
                      { label: 'Ethnicity', value: caregiver.ethnicity },
                      { label: 'US Citizen', value: caregiver.isUsCitizen !== undefined ? (caregiver.isUsCitizen ? 'Yes' : 'No') : null },
                    ].filter(item => item.value).map((item, idx) => (
                      <div key={idx} className="flex justify-between p-2 bg-white/60 rounded-lg">
                        <dt className="text-sm text-gray-600 font-medium">{item.label}</dt>
                        <dd className="text-sm font-bold text-gray-900">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl border-2 border-rose-200 p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center text-white shadow-md"><Heart className="w-4 h-4" /></div>
                    Emergency Contacts
                  </h3>
                  {profile.emergencyContacts.length === 0 ? (
                    <p className="text-sm text-gray-500 font-medium">No emergency contacts added</p>
                  ) : (
                    <div className="space-y-3">
                      {profile.emergencyContacts.map((contact) => (
                        <div key={contact.id} className="p-4 bg-white/60 rounded-xl">
                          <p className="font-bold text-gray-900">
                            {contact.firstName} {contact.lastName}
                            {contact.isPrimary && <span className="ml-2 text-xs font-bold text-rose-600 bg-rose-100 px-2 py-0.5 rounded-lg">(Primary)</span>}
                          </p>
                          {contact.relationship && <p className="text-sm text-gray-600 mt-1">{contact.relationship}</p>}
                          {contact.phone && <p className="text-sm text-gray-600 mt-1">{contact.phone}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white shadow-md"><Award className="w-4 h-4" /></div>
                    Skills
                  </h3>
                  {profile.skills.length === 0 ? (
                    <p className="text-sm text-gray-500 font-medium p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl">No skills added</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {profile.skills.map((skill, idx) => {
                        const colors = [
                          { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
                          { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
                          { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                        ];
                        const color = colors[idx % colors.length];
                        return (
                          <div key={skill.id} className={`p-4 bg-gradient-to-br ${color.bg} rounded-xl border-2 ${color.border}`}>
                            <p className="font-bold text-gray-900">{skill.skillName}</p>
                            <p className="text-sm text-gray-600 mt-1">{skill.skillCategory}</p>
                            {skill.proficiencyLevel && <p className="text-xs text-gray-500 mt-1 capitalize font-medium">{skill.proficiencyLevel}</p>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center text-white shadow-md"><Award className="w-4 h-4" /></div>
                    Certifications
                  </h3>
                  {profile.certifications.length === 0 ? (
                    <p className="text-sm text-gray-500 font-medium p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl">No certifications added</p>
                  ) : (
                    <div className="space-y-3">
                      {profile.certifications.map((cert) => (
                        <div key={cert.id} className={`flex items-center justify-between p-4 rounded-xl border-2 ${cert.isActive ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200' : 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200'}`}>
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-xl ${cert.isActive ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gradient-to-br from-gray-400 to-slate-500'} text-white shadow-md`}>
                              {cert.isActive ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900">{cert.certificationType}</p>
                              {cert.certificationName && <p className="text-sm text-gray-600">{cert.certificationName}</p>}
                            </div>
                          </div>
                          {cert.expirationDate && (
                            <div className="text-right">
                              <p className="text-sm text-gray-600 font-medium">Expires</p>
                              <p className="text-sm font-bold text-gray-900">{new Date(cert.expirationDate).toLocaleDateString()}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'documents' && (
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg flex items-center justify-center text-white shadow-md"><FileText className="w-4 h-4" /></div>
                  Documents
                </h3>
                {profile.documents.length === 0 ? (
                  <p className="text-sm text-gray-500 font-medium p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl">No documents uploaded</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {profile.documents.map((doc, idx) => {
                      const colors = [
                        { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' },
                        { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', icon: 'from-purple-500 to-violet-600' },
                        { bg: 'from-rose-50 to-pink-50', border: 'border-rose-200', icon: 'from-rose-500 to-pink-600' },
                      ];
                      const color = colors[idx % colors.length];
                      return (
                        <div key={doc.id} className={`p-4 bg-gradient-to-br ${color.bg} rounded-xl border-2 ${color.border} hover:shadow-lg transition-all`}>
                          <div className="flex items-start justify-between">
                            <div className={`w-10 h-10 bg-gradient-to-br ${color.icon} rounded-xl flex items-center justify-center text-white shadow-md`}><FileText className="w-5 h-5" /></div>
                            <span className="text-xs text-gray-500 font-bold">{doc.documentType}</span>
                          </div>
                          <p className="font-bold text-gray-900 mt-3">{doc.documentName || 'Untitled Document'}</p>
                          <p className="text-xs text-gray-500 mt-1 font-medium">{new Date(doc.uploadedAt).toLocaleDateString()}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'training' && (
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center text-white shadow-md"><Award className="w-4 h-4" /></div>
                  Training Records
                </h3>
                {profile.training.length === 0 ? (
                  <p className="text-sm text-gray-500 font-medium p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl">No training records</p>
                ) : (
                  <div className="space-y-3">
                    {profile.training.map((training, idx) => {
                      const colors = [
                        { bg: 'from-amber-50 to-orange-50', border: 'border-amber-200', icon: 'from-amber-500 to-orange-600' },
                        { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' },
                        { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', icon: 'from-emerald-500 to-teal-600' },
                      ];
                      const color = colors[idx % colors.length];
                      return (
                        <div key={training.id} className={`flex items-center justify-between p-4 bg-gradient-to-r ${color.bg} rounded-xl border-2 ${color.border}`}>
                          <div className="flex items-center gap-3">
                            <div className={`p-2 bg-gradient-to-br ${color.icon} rounded-xl text-white shadow-md`}><Award className="w-5 h-5" /></div>
                            <div>
                              <p className="font-bold text-gray-900 capitalize">{training.trainingModule.replace(/_/g, ' ')}</p>
                              {training.trainingCategory && <p className="text-sm text-gray-600 capitalize">{training.trainingCategory}</p>}
                            </div>
                          </div>
                          <div className="text-right">
                            {training.completionDate && <p className="text-sm font-bold text-gray-900">{new Date(training.completionDate).toLocaleDateString()}</p>}
                            {training.score && <p className="text-sm text-gray-600 font-medium">Score: {training.score}%</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center text-white shadow-md"><Briefcase className="w-4 h-4" /></div>
                  Employment History
                </h3>
                {profile.employmentHistory.length === 0 ? (
                  <p className="text-sm text-gray-500 font-medium p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl">No employment history</p>
                ) : (
                  <div className="space-y-4">
                    {profile.employmentHistory.map((job, idx) => {
                      const colors = [
                        { bg: 'from-rose-50 to-pink-50', border: 'border-rose-200' },
                        { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
                        { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
                      ];
                      const color = colors[idx % colors.length];
                      return (
                        <div key={job.id} className={`p-6 bg-gradient-to-r ${color.bg} rounded-xl border-2 ${color.border}`}>
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-bold text-gray-900">{job.positionTitle || 'Position Not Specified'}</h4>
                              <p className="text-gray-600 mt-1 font-medium">{job.companyName || 'Company Not Specified'}</p>
                            </div>
                            <div className="text-right text-sm text-gray-600 font-medium">
                              {job.startDate && <p>{new Date(job.startDate).toLocaleDateString()}</p>}
                              {job.endDate ? <p>to {new Date(job.endDate).toLocaleDateString()}</p> : job.startDate && <p>to Present</p>}
                            </div>
                          </div>
                          {job.jobDuties && <p className="text-sm text-gray-600 mt-3">{job.jobDuties}</p>}
                          {job.supervisorName && (
                            <div className="mt-3 pt-3 border-t border-white/50">
                              <p className="text-sm text-gray-600">
                                <span className="font-bold">Supervisor:</span> {job.supervisorName}
                                {job.supervisorPhone && ` • ${job.supervisorPhone}`}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
