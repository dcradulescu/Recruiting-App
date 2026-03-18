import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Users, Calendar, Shield, FileText, CheckSquare, GraduationCap, Mail, TrendingUp } from "lucide-react";

interface RecruitingStats {
  applications: {
    total: number;
    new: number;
    screening: number;
    interviewing: number;
  };
  interviews: {
    scheduled: number;
    completed: number;
  };
  backgroundChecks: {
    pending: number;
    inProgress: number;
  };
  offers: {
    sent: number;
    accepted: number;
  };
  onboarding: {
    active: number;
    completed: number;
  };
}

export default function RecruitingOverview() {
  const [stats, setStats] = useState<RecruitingStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setStats({
        applications: { total: 0, new: 0, screening: 0, interviewing: 0 },
        interviews: { scheduled: 0, completed: 0 },
        backgroundChecks: { pending: 0, inProgress: 0 },
        offers: { sent: 0, accepted: 0 },
        onboarding: { active: 0, completed: 0 }
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-teal-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading overview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-teal-50 to-emerald-50">
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-teal-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-100 to-emerald-100 hover:from-teal-200 hover:to-emerald-200 flex items-center justify-center transition-all border-2 border-teal-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-teal-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Recruiting Overview</h1>
                <p className="text-sm text-teal-600 font-semibold">End-to-end hiring pipeline metrics</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <MetricCard
            title="Applications"
            icon={<Users className="w-6 h-6" />}
            color={{ gradient: "from-blue-500 to-indigo-600", bg: "from-blue-50 to-indigo-50", border: "border-blue-300" }}
            link="/admin/applications"
            stats={[
              { label: "Total", value: stats?.applications.total || 0 },
              { label: "New", value: stats?.applications.new || 0 },
              { label: "Screening", value: stats?.applications.screening || 0 }
            ]}
          />

          <MetricCard
            title="Interviews"
            icon={<Calendar className="w-6 h-6" />}
            color={{ gradient: "from-purple-500 to-pink-600", bg: "from-purple-50 to-pink-50", border: "border-purple-300" }}
            link="/admin/interviews"
            stats={[
              { label: "Scheduled", value: stats?.interviews.scheduled || 0 },
              { label: "Completed", value: stats?.interviews.completed || 0 }
            ]}
          />

          <MetricCard
            title="Background Checks"
            icon={<Shield className="w-6 h-6" />}
            color={{ gradient: "from-amber-500 to-orange-600", bg: "from-amber-50 to-orange-50", border: "border-amber-300" }}
            link="/admin/background-checks"
            stats={[
              { label: "Pending", value: stats?.backgroundChecks.pending || 0 },
              { label: "In Progress", value: stats?.backgroundChecks.inProgress || 0 }
            ]}
          />

          <MetricCard
            title="Offer Letters"
            icon={<Mail className="w-6 h-6" />}
            color={{ gradient: "from-emerald-500 to-teal-600", bg: "from-emerald-50 to-teal-50", border: "border-emerald-300" }}
            link="/admin/offer-letters"
            stats={[
              { label: "Sent", value: stats?.offers.sent || 0 },
              { label: "Accepted", value: stats?.offers.accepted || 0 }
            ]}
          />

          <MetricCard
            title="Onboarding"
            icon={<CheckSquare className="w-6 h-6" />}
            color={{ gradient: "from-indigo-500 to-violet-600", bg: "from-indigo-50 to-violet-50", border: "border-indigo-300" }}
            link="/admin/onboarding"
            stats={[
              { label: "Active", value: stats?.onboarding.active || 0 },
              { label: "Completed", value: stats?.onboarding.completed || 0 }
            ]}
          />

          <MetricCard
            title="Training"
            icon={<GraduationCap className="w-6 h-6" />}
            color={{ gradient: "from-rose-500 to-pink-600", bg: "from-rose-50 to-pink-50", border: "border-rose-300" }}
            link="/admin/training"
            stats={[
              { label: "In Progress", value: 0 },
              { label: "Completed", value: 0 }
            ]}
          />
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <QuickActionCard
            title="View Pipeline"
            description="Visual Kanban board of all candidates"
            icon={<TrendingUp className="w-8 h-8" />}
            color={{ gradient: "from-cyan-500 to-blue-600", bg: "from-cyan-50 to-blue-50", border: "border-cyan-300" }}
            link="/admin/pipeline"
          />
          
          <QuickActionCard
            title="Documents"
            description="Review submitted documents and files"
            icon={<FileText className="w-8 h-8" />}
            color={{ gradient: "from-violet-500 to-purple-600", bg: "from-violet-50 to-purple-50", border: "border-violet-300" }}
            link="/admin/documents"
          />
        </div>
      </main>
    </div>
  );
}

function MetricCard({ 
  title, 
  icon, 
  color, 
  link, 
  stats 
}: { 
  title: string; 
  icon: React.ReactNode; 
  color: { gradient: string; bg: string; border: string };
  link: string;
  stats: { label: string; value: number }[];
}) {
  return (
    <Link
      to={link}
      className={`bg-gradient-to-br ${color.bg} rounded-2xl p-6 shadow-lg border-2 ${color.border} hover:shadow-2xl hover:scale-[1.03] transition-all`}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-14 h-14 bg-gradient-to-br ${color.gradient} rounded-xl flex items-center justify-center text-white shadow-lg`}>
          {icon}
        </div>
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      </div>
      
      <div className="space-y-3">
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-center justify-between bg-white/60 px-4 py-2 rounded-xl">
            <span className="text-sm text-gray-600 font-medium">{stat.label}</span>
            <span className="text-xl font-black text-gray-900">{stat.value}</span>
          </div>
        ))}
      </div>
    </Link>
  );
}

function QuickActionCard({ 
  title, 
  description, 
  icon, 
  color, 
  link 
}: { 
  title: string; 
  description: string; 
  icon: React.ReactNode; 
  color: { gradient: string; bg: string; border: string };
  link: string;
}) {
  return (
    <Link
      to={link}
      className={`bg-gradient-to-br ${color.bg} rounded-2xl p-6 shadow-lg border-2 ${color.border} hover:shadow-2xl hover:scale-[1.03] transition-all`}
    >
      <div className={`w-16 h-16 bg-gradient-to-br ${color.gradient} rounded-xl flex items-center justify-center text-white mb-4 shadow-lg`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600 font-medium">{description}</p>
    </Link>
  );
}
