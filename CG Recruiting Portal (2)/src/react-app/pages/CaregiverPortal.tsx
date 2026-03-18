import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Calendar, Clock, MapPin, FileText, AlertCircle, CheckCircle, LogOut, Menu, Home, User } from "lucide-react";

interface ActiveShift {
  id: number;
  clientFirstName: string;
  clientLastName: string;
  clientAddress: string;
  shiftStart: string;
  shiftEnd: string;
}

interface TimeEntry {
  id: number;
  clockInTime: string;
  shiftStart: string;
  shiftEnd: string;
  clientFirstName: string;
  clientLastName: string;
  clientAddress: string;
}

export default function CaregiverPortal() {
  const [caregiverId] = useState(1);
  const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null);
  const [upcomingShifts, setUpcomingShifts] = useState<ActiveShift[]>([]);
  const [loading, setLoading] = useState(true);
  const [clockingIn, setClockingIn] = useState(false);
  const [clockingOut, setClockingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [activeRes, shiftsRes] = await Promise.all([
        fetch(`/api/time-tracking/active/${caregiverId}`),
        fetch(`/api/shifts?caregiverId=${caregiverId}&status=scheduled&startDate=${new Date().toISOString().split('T')[0]}`)
      ]);
      const activeData = await activeRes.json();
      const shiftsData = await shiftsRes.json();
      setActiveEntry(activeData.entry);
      setUpcomingShifts(shiftsData.shifts || []);
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setLoading(false);
    }
  };

  const getLocation = (): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser"));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
    });
  };

  const handleClockIn = async (shiftId: number) => {
    setClockingIn(true);
    setError(null);
    try {
      const position = await getLocation();
      const response = await fetch("/api/time-tracking/clock-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shiftId,
          caregiverId,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          deviceInfo: navigator.userAgent
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to clock in");
      if (data.warning) setError(data.warning);
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to clock in");
    } finally {
      setClockingIn(false);
    }
  };

  const handleClockOut = async () => {
    if (!activeEntry) return;
    setClockingOut(true);
    setError(null);
    try {
      const position = await getLocation();
      const response = await fetch("/api/time-tracking/clock-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timeEntryId: activeEntry.id,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to clock out");
      if (data.warning) setError(data.warning);
      await loadData();
    } catch (err: any) {
      setError(err.message || "Failed to clock out");
    } finally {
      setClockingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading your schedule...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50 pb-24">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-cyan-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-xl flex items-center justify-center shadow-lg">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Caregiver Portal</h1>
                <p className="text-sm text-cyan-600 font-semibold">Time & Schedule</p>
              </div>
            </div>
            <button className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-100 to-sky-100 hover:from-cyan-200 hover:to-sky-200 flex items-center justify-center transition-all border-2 border-cyan-200 shadow-md hover:scale-105">
              <Menu className="w-5 h-5 text-cyan-600" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Error Alert */}
        {error && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 p-4 rounded-2xl shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md">
                <AlertCircle className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-amber-800 font-bold pt-2">{error}</p>
            </div>
          </div>
        )}

        {/* Active Shift Card */}
        {activeEntry ? (
          <div className="bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 rounded-3xl p-6 text-white shadow-2xl border-2 border-emerald-300">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5" />
              </div>
              <span className="text-sm font-black uppercase tracking-wider bg-white/20 px-3 py-1 rounded-lg">Currently Working</span>
            </div>
            
            <div className="mb-6">
              <h2 className="text-2xl font-black mb-2">
                {activeEntry.clientFirstName} {activeEntry.clientLastName}
              </h2>
              <div className="flex items-center gap-2 text-emerald-100 bg-white/10 px-3 py-2 rounded-xl">
                <MapPin className="w-4 h-4" />
                <span className="text-sm font-medium">{activeEntry.clientAddress}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <p className="text-xs text-emerald-100 mb-1 font-semibold">Clocked In</p>
                <p className="text-xl font-black">{new Date(activeEntry.clockInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <p className="text-xs text-emerald-100 mb-1 font-semibold">Shift Ends</p>
                <p className="text-xl font-black">{new Date(activeEntry.shiftEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>

            <button
              onClick={handleClockOut}
              disabled={clockingOut}
              className="w-full bg-white text-emerald-600 font-black py-4 rounded-2xl hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
            >
              {clockingOut ? (
                <><div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>Clocking Out...</>
              ) : (
                <><LogOut className="w-5 h-5" />Clock Out</>
              )}
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 shadow-xl border-2 border-gray-200">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Clock className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Not Currently Working</h3>
              <p className="text-sm text-gray-600 font-medium">Clock in when you arrive at your shift</p>
            </div>
          </div>
        )}

        {/* Upcoming Shifts */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Calendar className="w-5 h-5" />
              </div>
              Today's Schedule
            </h2>
            <Link to="/caregiver/schedule" className="px-4 py-2 bg-gradient-to-r from-purple-500 to-violet-600 text-white font-bold rounded-xl text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all">
              View All
            </Link>
          </div>

          {upcomingShifts.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-xl border-2 border-purple-200">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                <Calendar className="w-8 h-8 text-purple-500" />
              </div>
              <p className="text-gray-600 font-medium">No shifts scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingShifts.map((shift, idx) => {
                const colors = [
                  { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' },
                  { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', icon: 'from-purple-500 to-violet-600' },
                  { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', icon: 'from-emerald-500 to-teal-600' },
                ];
                const color = colors[idx % colors.length];
                return (
                  <div key={shift.id} className={`bg-gradient-to-br ${color.bg} rounded-2xl p-5 shadow-xl border-2 ${color.border}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className={`w-12 h-12 bg-gradient-to-br ${color.icon} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                          <User className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-lg mb-1">
                            {shift.clientFirstName} {shift.clientLastName}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-gray-600 bg-white/60 px-3 py-1 rounded-lg">
                            <MapPin className="w-4 h-4" />
                            <span className="font-medium">{shift.clientAddress}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-xl border border-gray-200">
                        <Clock className="w-4 h-4 text-gray-600" />
                        <span className="font-bold text-gray-800">
                          {new Date(shift.shiftStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                          {new Date(shift.shiftEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    {!activeEntry && (
                      <button
                        onClick={() => handleClockIn(shift.id)}
                        disabled={clockingIn}
                        className="w-full bg-gradient-to-r from-cyan-500 to-sky-600 text-white font-bold py-3.5 rounded-xl hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
                      >
                        {clockingIn ? (
                          <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Clocking In...</>
                        ) : (
                          <><Clock className="w-5 h-5" />Clock In</>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { to: '/caregiver/forms/incident', icon: AlertCircle, title: 'Report Incident', desc: 'File incident report', color: { bg: 'from-rose-50 to-pink-50', border: 'border-rose-200', icon: 'from-rose-500 to-pink-600' } },
            { to: '/caregiver/forms/time-off', icon: Calendar, title: 'Time Off', desc: 'Request time off', color: { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' } },
            { to: '/caregiver/schedule', icon: Calendar, title: 'My Schedule', desc: 'View all shifts', color: { bg: 'from-purple-50 to-violet-50', border: 'border-purple-200', icon: 'from-purple-500 to-violet-600' } },
            { to: '/caregiver/available-shifts', icon: FileText, title: 'Pick Up Shifts', desc: 'Available shifts', color: { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', icon: 'from-emerald-500 to-teal-600' } },
          ].map((action, idx) => (
            <Link key={idx} to={action.to} className={`bg-gradient-to-br ${action.color.bg} rounded-2xl p-5 shadow-xl border-2 ${action.color.border} hover:shadow-2xl hover:scale-[1.02] transition-all`}>
              <div className={`w-14 h-14 bg-gradient-to-br ${action.color.icon} rounded-xl flex items-center justify-center mb-3 shadow-lg`}>
                <action.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 mb-1">{action.title}</h3>
              <p className="text-xs text-gray-600 font-medium">{action.desc}</p>
            </Link>
          ))}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t-2 border-cyan-200 shadow-2xl">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-around">
            {[
              { icon: Home, label: 'Home', active: true },
              { icon: Calendar, label: 'Schedule', active: false },
              { icon: Clock, label: 'Hours', active: false },
              { icon: User, label: 'Profile', active: false },
            ].map((item, idx) => (
              <button key={idx} className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${item.active ? 'bg-gradient-to-br from-cyan-100 to-sky-100 border-2 border-cyan-300' : 'hover:bg-gray-100'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.active ? 'bg-gradient-to-br from-cyan-500 to-sky-600 shadow-md' : ''}`}>
                  <item.icon className={`w-5 h-5 ${item.active ? 'text-white' : 'text-gray-500'}`} />
                </div>
                <span className={`text-xs font-bold ${item.active ? 'text-cyan-700' : 'text-gray-500'}`}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}
