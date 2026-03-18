import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, GraduationCap, PlayCircle, CheckCircle, Clock,
  Award, BookOpen, FileText, Lock, ChevronRight, Star
} from 'lucide-react';

interface TrainingModule {
  id: number;
  title: string;
  description: string;
  duration: string;
  type: 'video' | 'reading' | 'quiz';
  completed: boolean;
  locked: boolean;
  progress: number;
}

interface Certificate {
  id: number;
  name: string;
  earnedDate: string;
  expiresDate: string;
}

export default function CandidateTrainingPortal() {
  const [loading, setLoading] = useState(true);
  const [modules, setModules] = useState<TrainingModule[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [activeModule, setActiveModule] = useState<TrainingModule | null>(null);
  const [overallProgress, setOverallProgress] = useState(0);

  useEffect(() => {
    fetchTrainingData();
  }, []);

  const fetchTrainingData = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    const moduleData: TrainingModule[] = [
      { id: 1, title: 'Introduction to Home Care', description: 'Learn the basics of providing quality home care services', duration: '15 min', type: 'video', completed: true, locked: false, progress: 100 },
      { id: 2, title: 'Safety & Infection Control', description: 'Essential safety protocols and infection prevention', duration: '20 min', type: 'video', completed: true, locked: false, progress: 100 },
      { id: 3, title: 'Communication Skills', description: 'Effective communication with clients and families', duration: '25 min', type: 'video', completed: false, locked: false, progress: 60 },
      { id: 4, title: 'Personal Care Assistance', description: 'Assisting with ADLs (Activities of Daily Living)', duration: '30 min', type: 'video', completed: false, locked: false, progress: 0 },
      { id: 5, title: 'Medication Reminders', description: 'Understanding medication management responsibilities', duration: '15 min', type: 'reading', completed: false, locked: true, progress: 0 },
      { id: 6, title: 'Emergency Procedures', description: 'How to handle emergency situations', duration: '20 min', type: 'video', completed: false, locked: true, progress: 0 },
      { id: 7, title: 'Documentation & Reporting', description: 'Proper documentation and shift reporting', duration: '15 min', type: 'reading', completed: false, locked: true, progress: 0 },
      { id: 8, title: 'Final Assessment', description: 'Complete your training certification', duration: '30 min', type: 'quiz', completed: false, locked: true, progress: 0 },
    ];
    setModules(moduleData);

    const completedCount = moduleData.filter(m => m.completed).length;
    const inProgressModule = moduleData.find(m => !m.completed && m.progress > 0);
    const progress = Math.round(((completedCount + (inProgressModule ? inProgressModule.progress / 100 : 0)) / moduleData.length) * 100);
    setOverallProgress(progress);

    setCertificates([
      { id: 1, name: 'CPR/First Aid Certification', earnedDate: '2024-06-15', expiresDate: '2026-06-15' },
    ]);

    setLoading(false);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <PlayCircle className="w-5 h-5" />;
      case 'reading': return <BookOpen className="w-5 h-5" />;
      case 'quiz': return <FileText className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const handleStartModule = (module: TrainingModule) => {
    if (module.locked) return;
    setActiveModule(module);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link to="/portal/candidate" className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <GraduationCap className="w-6 h-6 text-purple-400" />
                Training Portal
              </h1>
              <p className="text-slate-400 text-sm">Complete your onboarding training modules</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-purple-500 border-t-transparent"></div>
          </div>
        ) : activeModule ? (
          /* Active Module View */
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
            <button
              onClick={() => setActiveModule(null)}
              className="flex items-center gap-2 text-slate-400 hover:text-white mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to modules
            </button>
            
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-3 rounded-lg ${
                activeModule.type === 'video' ? 'bg-blue-500/20 text-blue-400' :
                activeModule.type === 'reading' ? 'bg-green-500/20 text-green-400' :
                'bg-purple-500/20 text-purple-400'
              }`}>
                {getTypeIcon(activeModule.type)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{activeModule.title}</h2>
                <p className="text-slate-400">{activeModule.description}</p>
              </div>
            </div>

            {/* Video Placeholder */}
            <div className="aspect-video bg-slate-900 rounded-lg flex items-center justify-center mb-6">
              <button className="w-20 h-20 rounded-full bg-purple-500/20 flex items-center justify-center hover:bg-purple-500/30 transition-colors">
                <PlayCircle className="w-12 h-12 text-purple-400" />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <Clock className="w-4 h-4" />
                  {activeModule.duration}
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <span className="capitalize">{activeModule.type}</span>
                </div>
              </div>
              <button className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                Mark as Complete
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Progress Card */}
              <div className="bg-gradient-to-r from-purple-500/20 to-indigo-500/20 rounded-xl border border-purple-500/30 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white">Your Progress</h2>
                  <span className="text-2xl font-bold text-purple-400">{overallProgress}%</span>
                </div>
                <div className="h-3 bg-slate-700/50 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
                <p className="text-sm text-slate-400 mt-2">
                  {modules.filter(m => m.completed).length} of {modules.length} modules completed
                </p>
              </div>

              {/* Module List */}
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Training Modules</h2>
                <div className="space-y-3">
                  {modules.map((module, idx) => (
                    <button
                      key={module.id}
                      onClick={() => handleStartModule(module)}
                      disabled={module.locked}
                      className={`w-full p-4 rounded-lg border text-left transition-all ${
                        module.locked
                          ? 'bg-slate-700/20 border-slate-700/30 cursor-not-allowed opacity-60'
                          : module.completed
                          ? 'bg-green-500/10 border-green-500/30 hover:bg-green-500/20'
                          : 'bg-slate-700/30 border-slate-600/50 hover:bg-slate-700/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          module.completed
                            ? 'bg-green-500/20 text-green-400'
                            : module.locked
                            ? 'bg-slate-600/50 text-slate-500'
                            : 'bg-purple-500/20 text-purple-400'
                        }`}>
                          {module.completed ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : module.locked ? (
                            <Lock className="w-5 h-5" />
                          ) : (
                            <span className="font-bold">{idx + 1}</span>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-white font-medium">{module.title}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded ${
                              module.type === 'video' ? 'bg-blue-500/20 text-blue-400' :
                              module.type === 'reading' ? 'bg-green-500/20 text-green-400' :
                              'bg-purple-500/20 text-purple-400'
                            }`}>
                              {module.type}
                            </span>
                          </div>
                          <p className="text-sm text-slate-400">{module.description}</p>
                          {module.progress > 0 && module.progress < 100 && (
                            <div className="mt-2 h-1.5 bg-slate-700/50 rounded-full overflow-hidden w-32">
                              <div className="h-full bg-purple-500 rounded-full" style={{ width: `${module.progress}%` }} />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <Clock className="w-4 h-4" />
                          {module.duration}
                        </div>
                        {!module.locked && <ChevronRight className="w-5 h-5 text-slate-400" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Certificates */}
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  Certificates
                </h3>
                {certificates.length === 0 ? (
                  <p className="text-slate-400 text-sm">Complete training to earn certificates.</p>
                ) : (
                  <div className="space-y-3">
                    {certificates.map(cert => (
                      <div key={cert.id} className="p-3 bg-slate-700/30 rounded-lg">
                        <div className="flex items-center gap-2 mb-1">
                          <Star className="w-4 h-4 text-amber-400" />
                          <span className="text-white font-medium text-sm">{cert.name}</span>
                        </div>
                        <p className="text-xs text-slate-400">Earned: {cert.earnedDate}</p>
                        <p className="text-xs text-slate-400">Expires: {cert.expiresDate}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upcoming Certificate */}
              <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-xl border border-amber-500/30 p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Caregiver Certification</p>
                    <p className="text-sm text-slate-400">Complete all modules to earn</p>
                  </div>
                </div>
                <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${overallProgress}%` }} />
                </div>
                <p className="text-xs text-amber-400 mt-2">{100 - overallProgress}% remaining</p>
              </div>

              {/* Help */}
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                <h3 className="text-white font-semibold mb-3">Need Help?</h3>
                <p className="text-sm text-slate-400 mb-3">
                  Contact our training support team if you have questions about the modules.
                </p>
                <a href="mailto:training@example.com" className="text-purple-400 text-sm hover:underline">
                  training@example.com
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
