import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, CheckSquare, Users, ClipboardList, GraduationCap, FileCheck } from "lucide-react";

export default function Onboarding() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      // This would need to be implemented to aggregate all onboarding tasks
    } catch (error) {
      console.error("Error loading onboarding tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-cyan-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading onboarding...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-cyan-50 to-teal-50">
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-sky-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-100 to-cyan-100 hover:from-sky-200 hover:to-cyan-200 flex items-center justify-center transition-all border-2 border-sky-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-sky-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Onboarding</h1>
                <p className="text-sm text-sky-600 font-semibold">Track new hire onboarding progress</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Active Onboardings', value: '0', icon: Users, color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200' },
            { label: 'Pending Tasks', value: '0', icon: ClipboardList, color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200' },
            { label: 'Training Required', value: '0', icon: GraduationCap, color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50', border: 'border-purple-200' },
            { label: 'Completed', value: '0', icon: FileCheck, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200' },
          ].map((stat, index) => (
            <div key={index} className={`bg-gradient-to-br ${stat.bg} rounded-2xl p-5 shadow-lg border-2 ${stat.border}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
              <p className="text-3xl font-black text-gray-900 mb-1">{stat.value}</p>
              <p className="text-sm text-gray-600 font-semibold">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Onboarding Stages */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border-2 border-sky-200 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-cyan-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <ClipboardList className="w-5 h-5" />
            </div>
            Onboarding Pipeline
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              { stage: 'Documents', count: 0, color: 'from-blue-500 to-indigo-600', bg: 'from-blue-50 to-indigo-50' },
              { stage: 'Background Check', count: 0, color: 'from-purple-500 to-violet-600', bg: 'from-purple-50 to-violet-50' },
              { stage: 'Training', count: 0, color: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50' },
              { stage: 'Equipment', count: 0, color: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50' },
              { stage: 'Complete', count: 0, color: 'from-green-500 to-emerald-600', bg: 'from-green-50 to-emerald-50' },
            ].map((stage, index) => (
              <div key={index} className={`bg-gradient-to-br ${stage.bg} rounded-xl p-4 border-2 border-white/50 text-center hover:shadow-lg hover:scale-105 transition-all cursor-pointer`}>
                <div className={`w-10 h-10 bg-gradient-to-br ${stage.color} rounded-lg flex items-center justify-center text-white shadow-md mx-auto mb-2`}>
                  <span className="font-black">{stage.count}</span>
                </div>
                <p className="text-sm font-bold text-gray-700">{stage.stage}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Empty State */}
        <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-sky-200">
          <div className="w-20 h-20 bg-gradient-to-br from-sky-100 to-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <CheckSquare className="w-10 h-10 text-sky-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Onboarding Dashboard</h2>
          <p className="text-gray-600 font-medium mb-6">View onboarding tasks from individual application pages</p>
          <Link 
            to="/admin/applications"
            className="inline-flex px-6 py-3 bg-gradient-to-r from-sky-500 to-cyan-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all"
          >
            View Applications →
          </Link>
        </div>
      </main>
    </div>
  );
}
