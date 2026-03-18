import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, Filter, AlertCircle, CheckCircle, Clock, Inbox } from "lucide-react";

interface Ticket {
  id: number;
  subject: string;
  priority: string;
  category: string;
  status: string;
  customerEmail: string;
  customerName: string;
  createdAt: string;
  updatedAt: string;
}

export default function SupportTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filter, setFilter] = useState<string>("open");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTickets();
  }, [filter]);

  const loadTickets = async () => {
    try {
      const url = filter === "all" ? "/api/tickets" : `/api/tickets?status=${filter}`;
      const response = await fetch(url);
      const data = await response.json();
      setTickets(data.tickets || []);
    } catch (error) {
      console.error("Error loading tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityStyles = (priority: string) => {
    switch (priority) {
      case 'urgent': return { gradient: 'from-red-500 to-rose-600', bg: 'from-red-50 to-rose-50', border: 'border-red-300', text: 'text-red-700' };
      case 'high': return { gradient: 'from-orange-500 to-amber-600', bg: 'from-orange-50 to-amber-50', border: 'border-orange-300', text: 'text-orange-700' };
      case 'medium': return { gradient: 'from-yellow-500 to-amber-600', bg: 'from-yellow-50 to-amber-50', border: 'border-yellow-300', text: 'text-yellow-700' };
      case 'low': return { gradient: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-300', text: 'text-emerald-700' };
      default: return { gradient: 'from-slate-500 to-gray-600', bg: 'from-slate-50 to-gray-50', border: 'border-slate-300', text: 'text-slate-700' };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      case 'closed': return <CheckCircle className="w-4 h-4" />;
      case 'in_progress': return <Clock className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 border-emerald-300';
      case 'closed': return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 border-gray-300';
      case 'in_progress': return 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 border-blue-300';
      default: return 'bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-700 border-amber-300';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-fuchsia-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-rose-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link 
              to="/admin" 
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-100 to-pink-100 hover:from-rose-200 hover:to-pink-200 flex items-center justify-center transition-all border-2 border-rose-300 shadow-md hover:scale-105"
            >
              <ArrowLeft className="w-5 h-5 text-rose-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
              <p className="text-sm text-rose-600 font-semibold">{tickets.length} tickets</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-5 shadow-xl border-2 border-rose-200 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
              <Filter className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900">Filter by status:</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'open', label: 'Open', color: 'from-amber-500 to-orange-600' },
              { key: 'in_progress', label: 'In Progress', color: 'from-blue-500 to-indigo-600' },
              { key: 'waiting_customer', label: 'Waiting', color: 'from-purple-500 to-violet-600' },
              { key: 'resolved', label: 'Resolved', color: 'from-emerald-500 to-teal-600' },
              { key: 'closed', label: 'Closed', color: 'from-gray-500 to-slate-600' },
              { key: 'all', label: 'All', color: 'from-rose-500 to-pink-600' },
            ].map(({ key, label, color }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
                  filter === key
                    ? `bg-gradient-to-r ${color} text-white shadow-lg scale-105`
                    : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 hover:from-gray-200 hover:to-slate-200 border-2 border-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tickets */}
        {tickets.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-rose-200">
            <div className="w-20 h-20 bg-gradient-to-br from-rose-100 to-pink-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Inbox className="w-10 h-10 text-rose-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No {filter} tickets</h2>
            <p className="text-gray-600 font-medium">Tickets will appear here when customers reach out for support</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => {
              const priorityStyles = getPriorityStyles(ticket.priority);
              return (
                <div
                  key={ticket.id}
                  className={`bg-gradient-to-r ${priorityStyles.bg} rounded-2xl p-6 shadow-lg border-2 ${priorityStyles.border} hover:shadow-2xl hover:scale-[1.01] transition-all`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-4 h-4 bg-gradient-to-r ${priorityStyles.gradient} rounded-full shadow-md`} />
                        <span className={`text-xs font-black uppercase ${priorityStyles.text}`}>{ticket.priority} Priority</span>
                        <span className="px-3 py-1 bg-white/60 text-gray-600 text-xs font-bold rounded-lg border border-white/50">
                          {ticket.category}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{ticket.subject}</h3>
                      <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                        <span className="font-bold">{ticket.customerName}</span>
                        <span className="text-gray-400">•</span>
                        <span>{ticket.customerEmail}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border-2 ${getStatusStyles(ticket.status)}`}>
                        {getStatusIcon(ticket.status)}
                        {ticket.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t-2 border-white/50">
                    <span className="text-xs text-gray-500 font-medium">
                      Created {new Date(ticket.createdAt).toLocaleDateString()} • Updated {new Date(ticket.updatedAt).toLocaleDateString()}
                    </span>
                    <div className="flex gap-2">
                      <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold rounded-xl transition-all text-sm shadow-lg">
                        View Details
                      </button>
                      {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                        <button className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl transition-all text-sm shadow-lg">
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
