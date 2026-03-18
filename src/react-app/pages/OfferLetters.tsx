import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowLeft, FileText, CheckCircle, XCircle, Clock, Send, Mail } from "lucide-react";

interface OfferLetter {
  id: number;
  applicationId: number;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  position: string;
  hourlyRate: string;
  hoursPerWeek: string;
  startDate: string;
  status: string;
  sentAt: string;
  acceptedAt: string;
  declinedAt: string;
  expiresAt: string;
}

export default function OfferLetters() {
  const [offers, setOffers] = useState<OfferLetter[]>([]);
  const [filter, setFilter] = useState<string>("sent");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOffers();
  }, [filter]);

  const loadOffers = async () => {
    try {
      const url = filter === "all" ? "/api/offer-letters" : `/api/offer-letters?status=${filter}`;
      const response = await fetch(url);
      const data = await response.json();
      setOffers(data.offers || []);
    } catch (error) {
      console.error("Error loading offer letters:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircle className="w-4 h-4" />;
      case 'declined': return <XCircle className="w-4 h-4" />;
      case 'sent': return <Send className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'accepted': return { bg: 'from-emerald-100 to-teal-100', text: 'text-emerald-700', border: 'border-emerald-300' };
      case 'declined': return { bg: 'from-red-100 to-rose-100', text: 'text-red-700', border: 'border-red-300' };
      case 'sent': return { bg: 'from-blue-100 to-indigo-100', text: 'text-blue-700', border: 'border-blue-300' };
      default: return { bg: 'from-gray-100 to-slate-100', text: 'text-gray-700', border: 'border-gray-300' };
    }
  };

  const getCardStyles = (index: number) => {
    const styles = [
      { bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200', icon: 'from-emerald-500 to-teal-600' },
      { bg: 'from-cyan-50 to-sky-50', border: 'border-cyan-200', icon: 'from-cyan-500 to-sky-600' },
      { bg: 'from-blue-50 to-indigo-50', border: 'border-blue-200', icon: 'from-blue-500 to-indigo-600' },
      { bg: 'from-violet-50 to-purple-50', border: 'border-violet-200', icon: 'from-violet-500 to-purple-600' },
    ];
    return styles[index % styles.length];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading offer letters...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <header className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-emerald-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin" 
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 hover:from-emerald-200 hover:to-teal-200 flex items-center justify-center transition-all border-2 border-emerald-300 shadow-md hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5 text-emerald-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Offer Letters</h1>
                <p className="text-sm text-emerald-600 font-semibold">{offers.length} total offers</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl p-5 shadow-xl border-2 border-emerald-200 mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {[
              { key: 'draft', label: 'Draft', color: 'from-gray-500 to-slate-600' },
              { key: 'sent', label: 'Sent', color: 'from-blue-500 to-indigo-600' },
              { key: 'accepted', label: 'Accepted', color: 'from-emerald-500 to-teal-600' },
              { key: 'declined', label: 'Declined', color: 'from-red-500 to-rose-600' },
              { key: 'all', label: 'All', color: 'from-cyan-500 to-teal-600' },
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

        {offers.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-xl border-2 border-emerald-200">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Mail className="w-10 h-10 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No {filter} offer letters</h2>
            <p className="text-gray-600 font-medium">Offer letters will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {offers.map((offer, index) => {
              const statusStyles = getStatusStyles(offer.status);
              const cardStyles = getCardStyles(index);
              
              return (
                <div
                  key={offer.id}
                  className={`bg-gradient-to-br ${cardStyles.bg} rounded-2xl p-6 shadow-lg border-2 ${cardStyles.border} hover:shadow-2xl hover:scale-[1.02] transition-all`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-14 h-14 bg-gradient-to-br ${cardStyles.icon} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                        <FileText className="w-7 h-7" />
                      </div>
                      <div>
                        <Link
                          to={`/admin/applications/${offer.applicationId}`}
                          className="font-bold text-gray-900 hover:text-emerald-600 transition-colors text-lg"
                        >
                          {offer.candidateName}
                        </Link>
                        <p className="text-sm text-gray-600 font-medium">{offer.candidateEmail}</p>
                      </div>
                    </div>
                    <span className={`px-4 py-2 bg-gradient-to-r ${statusStyles.bg} rounded-xl text-xs font-bold flex items-center gap-2 border-2 ${statusStyles.border} ${statusStyles.text}`}>
                      {getStatusIcon(offer.status)}
                      {offer.status}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                      <p className="text-xs text-gray-500 font-medium mb-1">Position</p>
                      <p className="text-sm font-bold text-gray-900">{offer.position}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                        <p className="text-xs text-gray-500 font-medium mb-1">Hourly Rate</p>
                        <p className="text-lg font-black text-emerald-600">${offer.hourlyRate}/hr</p>
                      </div>
                      {offer.hoursPerWeek && (
                        <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                          <p className="text-xs text-gray-500 font-medium mb-1">Hours/Week</p>
                          <p className="text-sm font-bold text-gray-700">{offer.hoursPerWeek}</p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                        <p className="text-xs text-gray-500 font-medium mb-1">Start Date</p>
                        <p className="text-sm font-bold text-gray-700">
                          {new Date(offer.startDate).toLocaleDateString()}
                        </p>
                      </div>

                      {offer.sentAt && (
                        <div className="bg-white/60 rounded-xl p-3 border border-white/50">
                          <p className="text-xs text-gray-500 font-medium mb-1">Sent</p>
                          <p className="text-sm font-bold text-blue-600">
                            {new Date(offer.sentAt).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>

                    {offer.acceptedAt && (
                      <div className="bg-gradient-to-r from-emerald-100 to-teal-100 rounded-xl p-3 border-2 border-emerald-300">
                        <p className="text-xs text-emerald-600 font-medium mb-1">Accepted</p>
                        <p className="text-sm font-bold text-emerald-700">
                          {new Date(offer.acceptedAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    {offer.declinedAt && (
                      <div className="bg-gradient-to-r from-red-100 to-rose-100 rounded-xl p-3 border-2 border-red-300">
                        <p className="text-xs text-red-600 font-medium mb-1">Declined</p>
                        <p className="text-sm font-bold text-red-700">
                          {new Date(offer.declinedAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    {offer.expiresAt && !offer.acceptedAt && !offer.declinedAt && (
                      <div className="bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl p-3 border-2 border-amber-300">
                        <p className="text-xs text-amber-600 font-medium mb-1">Expires</p>
                        <p className="text-sm font-bold text-amber-700">
                          {new Date(offer.expiresAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}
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
