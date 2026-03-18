import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Calendar, Clock, Video, MapPin, CheckCircle,
  AlertCircle, User, Phone, ChevronLeft, ChevronRight
} from 'lucide-react';

interface TimeSlot {
  id: string;
  date: string;
  time: string;
  available: boolean;
  type: 'video' | 'in-person' | 'phone';
}

interface ScheduledInterview {
  id: number;
  type: string;
  date: string;
  time: string;
  location: string;
  interviewer: string;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export default function CandidateInterviewScheduler() {
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [scheduledInterviews, setScheduledInterviews] = useState<ScheduledInterview[]>([]);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate available slots for next 2 weeks
    const slots: TimeSlot[] = [];
    const times = ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'];
    const types: ('video' | 'in-person' | 'phone')[] = ['video', 'in-person', 'phone'];
    
    for (let i = 1; i <= 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      if (date.getDay() !== 0 && date.getDay() !== 6) { // Skip weekends
        times.forEach((time, idx) => {
          slots.push({
            id: `${date.toISOString().split('T')[0]}-${idx}`,
            date: date.toISOString().split('T')[0],
            time,
            available: Math.random() > 0.3,
            type: types[Math.floor(Math.random() * types.length)],
          });
        });
      }
    }
    setAvailableSlots(slots);

    setScheduledInterviews([
      {
        id: 1,
        type: 'Phone Screen',
        date: '2025-01-20',
        time: '10:00 AM',
        location: 'Phone Call',
        interviewer: 'Sarah Johnson',
        status: 'completed',
      },
    ]);

    setLoading(false);
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: (Date | null)[] = [];
    
    // Add empty days for padding
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }
    
    // Add actual days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  
  const hasAvailableSlots = (date: Date) => {
    const dateStr = formatDate(date);
    return availableSlots.some(s => s.date === dateStr && s.available);
  };

  const getSlotsForDate = (dateStr: string) => {
    return availableSlots.filter(s => s.date === dateStr && s.available);
  };

  const handleConfirmBooking = async () => {
    if (!selectedSlot) return;
    setConfirming(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    alert(`Interview scheduled for ${selectedSlot.date} at ${selectedSlot.time}`);
    setSelectedSlot(null);
    setSelectedDate(null);
    setConfirming(false);
    fetchData();
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="w-4 h-4 text-blue-400" />;
      case 'in-person': return <MapPin className="w-4 h-4 text-green-400" />;
      case 'phone': return <Phone className="w-4 h-4 text-purple-400" />;
      default: return <Calendar className="w-4 h-4 text-slate-400" />;
    }
  };

  const days = getDaysInMonth(currentMonth);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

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
                <Calendar className="w-6 h-6 text-teal-400" />
                Schedule Interview
              </h1>
              <p className="text-slate-400 text-sm">Select an available time slot for your interview</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-teal-500 border-t-transparent"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <div className="lg:col-span-2 bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white">
                  {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                    className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 text-slate-400" />
                  </button>
                  <button
                    onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                    className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-sm text-slate-400 py-2">{day}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {days.map((day, idx) => {
                  if (!day) return <div key={idx} className="p-3" />;
                  
                  const dateStr = formatDate(day);
                  const isToday = day.getTime() === today.getTime();
                  const isPast = day < today;
                  const hasSlots = hasAvailableSlots(day);
                  const isSelected = selectedDate === dateStr;

                  return (
                    <button
                      key={idx}
                      onClick={() => !isPast && hasSlots && setSelectedDate(dateStr)}
                      disabled={isPast || !hasSlots}
                      className={`p-3 rounded-lg text-center transition-all ${
                        isSelected
                          ? 'bg-teal-500 text-white'
                          : isPast
                          ? 'text-slate-600 cursor-not-allowed'
                          : hasSlots
                          ? 'bg-slate-700/30 text-white hover:bg-teal-500/30 cursor-pointer'
                          : 'text-slate-500 cursor-not-allowed'
                      } ${isToday ? 'ring-2 ring-teal-500/50' : ''}`}
                    >
                      <span className="text-sm">{day.getDate()}</span>
                      {hasSlots && !isPast && (
                        <div className="w-1.5 h-1.5 bg-teal-400 rounded-full mx-auto mt-1" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Time Slots */}
              {selectedDate && (
                <div className="mt-6 pt-6 border-t border-slate-700/50">
                  <h3 className="text-white font-medium mb-4">
                    Available times for {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {getSlotsForDate(selectedDate).map(slot => (
                      <button
                        key={slot.id}
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-3 rounded-lg border text-left transition-all ${
                          selectedSlot?.id === slot.id
                            ? 'bg-teal-500/20 border-teal-500/50'
                            : 'bg-slate-700/30 border-slate-600/50 hover:bg-slate-700/50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <span className="text-white font-medium">{slot.time}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-1 text-xs text-slate-400">
                          {getTypeIcon(slot.type)}
                          <span className="capitalize">{slot.type}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Booking Confirmation */}
              {selectedSlot && (
                <div className="bg-teal-500/10 rounded-xl border border-teal-500/30 p-6">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-teal-400" />
                    Confirm Booking
                  </h3>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-slate-300">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {new Date(selectedSlot.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <Clock className="w-4 h-4 text-slate-400" />
                      {selectedSlot.time}
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      {getTypeIcon(selectedSlot.type)}
                      <span className="capitalize">{selectedSlot.type} Interview</span>
                    </div>
                  </div>
                  <button
                    onClick={handleConfirmBooking}
                    disabled={confirming}
                    className="w-full py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50"
                  >
                    {confirming ? 'Confirming...' : 'Confirm Interview'}
                  </button>
                </div>
              )}

              {/* Scheduled Interviews */}
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                <h3 className="text-white font-semibold mb-4">Your Interviews</h3>
                {scheduledInterviews.length === 0 ? (
                  <p className="text-slate-400 text-sm">No interviews scheduled yet.</p>
                ) : (
                  <div className="space-y-3">
                    {scheduledInterviews.map(interview => (
                      <div key={interview.id} className="p-3 bg-slate-700/30 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-white font-medium">{interview.type}</span>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            interview.status === 'upcoming' ? 'bg-blue-500/20 text-blue-400' :
                            interview.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>
                            {interview.status}
                          </span>
                        </div>
                        <div className="text-sm text-slate-400 space-y-1">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3 h-3" />
                            {interview.date} at {interview.time}
                          </div>
                          <div className="flex items-center gap-2">
                            <User className="w-3 h-3" />
                            {interview.interviewer}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tips */}
              <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-400" />
                  Interview Tips
                </h3>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>• Test your video/audio before the call</li>
                  <li>• Have your resume ready to reference</li>
                  <li>• Prepare questions about the role</li>
                  <li>• Join 5 minutes early</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
