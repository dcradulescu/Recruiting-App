import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Calendar, Plus, ChevronLeft, ChevronRight, Users, Filter, Download, Copy } from "lucide-react";

interface Shift {
  id: number;
  clientId: number;
  caregiverId: number | null;
  startTime: string;
  endTime: string;
  status: string;
  shiftType: string;
  hourlyRate: number | null;
  clientFirstName: string;
  clientLastName: string;
  clientAddress: string;
  caregiverFirstName: string | null;
  caregiverLastName: string | null;
  isAvailableForPickup: number;
}

interface DaySchedule {
  date: string;
  shifts: Shift[];
  totalHours: number;
  totalCost: number;
  staffingLevel: 'good' | 'warning' | 'critical';
}

export default function Scheduling() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [weekSchedule, setWeekSchedule] = useState<DaySchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'week' | 'day'>('week');
  const [showFilters, setShowFilters] = useState(false);
  const [weekStats, setWeekStats] = useState({
    totalShifts: 0,
    totalHours: 0,
    totalCost: 0,
    unassignedShifts: 0,
    conflicts: 0
  });

  useEffect(() => {
    loadWeekSchedule();
  }, [currentDate]);

  const loadWeekSchedule = async () => {
    setLoading(true);
    try {
      const startOfWeek = getStartOfWeek(currentDate);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 7);

      const response = await fetch(
        `/api/shifts?startDate=${startOfWeek.toISOString()}&endDate=${endOfWeek.toISOString()}`
      );
      const data = await response.json();
      const shifts = data.shifts || [];

      // Group shifts by day
      const schedule: DaySchedule[] = [];
      let totalShifts = 0;
      let totalHours = 0;
      let totalCost = 0;
      let unassignedShifts = 0;

      for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];

        const dayShifts = shifts.filter((shift: Shift) => {
          const shiftDate = new Date(shift.startTime).toISOString().split('T')[0];
          return shiftDate === dateStr;
        });

        const dayHours = dayShifts.reduce((acc: number, shift: Shift) => {
          const start = new Date(shift.startTime);
          const end = new Date(shift.endTime);
          return acc + (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        }, 0);

        const dayCost = dayShifts.reduce((acc: number, shift: Shift) => {
          const start = new Date(shift.startTime);
          const end = new Date(shift.endTime);
          const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
          return acc + (hours * (shift.hourlyRate || 0));
        }, 0);

        const unassigned = dayShifts.filter((s: Shift) => !s.caregiverId).length;
        
        schedule.push({
          date: dateStr,
          shifts: dayShifts,
          totalHours: dayHours,
          totalCost: dayCost,
          staffingLevel: unassigned > 2 ? 'critical' : unassigned > 0 ? 'warning' : 'good'
        });

        totalShifts += dayShifts.length;
        totalHours += dayHours;
        totalCost += dayCost;
        unassignedShifts += unassigned;
      }

      setWeekSchedule(schedule);
      setWeekStats({
        totalShifts,
        totalHours: Math.round(totalHours * 10) / 10,
        totalCost: Math.round(totalCost),
        unassignedShifts,
        conflicts: 0 // TODO: Calculate actual conflicts
      });
    } catch (error) {
      console.error("Error loading schedule:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStartOfWeek = (date: Date): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const copyWeek = async () => {
    if (!confirm('Copy this week\'s schedule to next week?')) return;
    
    // TODO: Implement copy week functionality
    alert('Copy week feature coming soon');
  };

  const exportSchedule = () => {
    // TODO: Implement export functionality
    alert('Export feature coming soon');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'in_progress': return 'bg-green-100 text-green-700 border-green-200';
      case 'completed': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      case 'no_show': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStaffingColor = (level: string) => {
    switch (level) {
      case 'good': return 'bg-green-100 text-green-700';
      case 'warning': return 'bg-yellow-100 text-yellow-700';
      case 'critical': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading schedule...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Schedule Management</h1>
                <p className="text-sm text-slate-600">Weekly workforce planning</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={copyWeek}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy Week
              </button>
              <button
                onClick={exportSchedule}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              <Link
                to="/admin/scheduling/create"
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New Shift
              </Link>
            </div>
          </div>

          {/* Week Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-4 text-white">
              <p className="text-xs opacity-90 mb-1">Total Shifts</p>
              <p className="text-2xl font-bold">{weekStats.totalShifts}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-4 text-white">
              <p className="text-xs opacity-90 mb-1">Total Hours</p>
              <p className="text-2xl font-bold">{weekStats.totalHours}</p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-xl p-4 text-white">
              <p className="text-xs opacity-90 mb-1">Labor Cost</p>
              <p className="text-2xl font-bold">${weekStats.totalCost.toLocaleString()}</p>
            </div>
            <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-xl p-4 text-white">
              <p className="text-xs opacity-90 mb-1">Unassigned</p>
              <p className="text-2xl font-bold">{weekStats.unassignedShifts}</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl p-4 text-white">
              <p className="text-xs opacity-90 mb-1">Conflicts</p>
              <p className="text-2xl font-bold">{weekStats.conflicts}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Calendar Navigation */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigateWeek('prev')}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-slate-700" />
              </button>
              <button
                onClick={goToToday}
                className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-xl font-semibold transition-colors"
              >
                Today
              </button>
              <button
                onClick={() => navigateWeek('next')}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-slate-700" />
              </button>
              <h2 className="text-xl font-bold text-slate-900 ml-3">
                Week of {getStartOfWeek(currentDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                Filters
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => setView('week')}
                  className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                    view === 'week'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Week
                </button>
                <button
                  onClick={() => setView('day')}
                  className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                    view === 'day'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Day
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Week View */}
        <div className="grid grid-cols-7 gap-4">
          {weekSchedule.map((day) => {
            const date = new Date(day.date);
            const isToday = date.toDateString() === new Date().toDateString();
            
            return (
              <div key={day.date} className="space-y-3">
                {/* Day Header */}
                <div className={`rounded-2xl p-4 ${
                  isToday 
                    ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg' 
                    : 'bg-white border border-slate-200'
                }`}>
                  <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${
                    isToday ? 'text-blue-100' : 'text-slate-600'
                  }`}>
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                  <p className={`text-2xl font-bold ${
                    isToday ? 'text-white' : 'text-slate-900'
                  }`}>
                    {date.getDate()}
                  </p>
                  <div className="mt-3 pt-3 border-t border-white/20 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={isToday ? 'text-blue-100' : 'text-slate-600'}>Shifts</span>
                      <span className="font-bold">{day.shifts.length}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className={isToday ? 'text-blue-100' : 'text-slate-600'}>Hours</span>
                      <span className="font-bold">{Math.round(day.totalHours * 10) / 10}</span>
                    </div>
                    <div className={`mt-2 px-2 py-1 rounded-lg text-xs font-bold text-center ${getStaffingColor(day.staffingLevel)}`}>
                      {day.staffingLevel === 'good' ? 'Fully Staffed' : 
                       day.staffingLevel === 'warning' ? 'Needs Coverage' : 
                       'Critical Shortage'}
                    </div>
                  </div>
                </div>

                {/* Shifts */}
                <div className="space-y-2">
                  {day.shifts.length === 0 ? (
                    <div className="bg-white/50 border border-dashed border-slate-300 rounded-xl p-6 text-center">
                      <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-500">No shifts</p>
                    </div>
                  ) : (
                    day.shifts.map(shift => (
                      <div
                        key={shift.id}
                        className={`rounded-xl p-3 border shadow-sm hover:shadow-md transition-all cursor-pointer ${
                          shift.caregiverId 
                            ? getStatusColor(shift.status)
                            : 'bg-orange-50 border-orange-200 text-orange-800'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="text-xs font-bold">
                            {new Date(shift.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {shift.isAvailableForPickup === 1 && (
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          )}
                        </div>
                        <p className="text-xs font-bold mb-1 line-clamp-1">
                          {shift.clientFirstName} {shift.clientLastName}
                        </p>
                        {shift.caregiverId ? (
                          <p className="text-xs opacity-75 line-clamp-1">
                            {shift.caregiverFirstName} {shift.caregiverLastName}
                          </p>
                        ) : (
                          <p className="text-xs font-semibold flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            Unassigned
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
