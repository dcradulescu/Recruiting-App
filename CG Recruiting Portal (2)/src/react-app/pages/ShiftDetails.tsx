import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, Save, DollarSign, Clock, FileText, Car, AlertCircle, Calculator } from "lucide-react";

interface Shift {
  id: number;
  clientFirstName: string;
  clientLastName: string;
  caregiverFirstName: string;
  caregiverLastName: string;
  startTime: string;
  endTime: string;
  status: string;
  shiftType: string;
  hourlyRate: number;
  documentation: string;
  statusNotes: string;
  travelMiles: number;
  errandMiles: number;
  paidHoursOverride: number;
  billedHoursOverride: number;
  payRateOverride: number;
  billRateOverride: number;
  isOvertime: number;
  isWeekend: number;
  isCoupleCare: number;
}

interface PayCalculation {
  paidHours: number;
  payRate: number;
  basePay: number;
  travelPay: number;
  mileageReimbursement: number;
  totalPay: number;
}

export default function ShiftDetails() {
  const { id } = useParams();
  const [shift, setShift] = useState<Shift | null>(null);
  const [payCalc, setPayCalc] = useState<PayCalculation | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [overrides, setOverrides] = useState({
    paidHoursOverride: '',
    billedHoursOverride: '',
    payRateOverride: '',
    billRateOverride: '',
    travelMiles: '',
    errandMiles: '',
    isOvertime: false,
    isWeekend: false,
    isCoupleCare: false,
    documentation: '',
    statusNotes: ''
  });

  useEffect(() => {
    loadShift();
  }, [id]);

  const loadShift = async () => {
    try {
      const response = await fetch(`/api/shifts?id=${id}`);
      const data = await response.json();
      const shiftData = data.shifts?.[0];
      
      if (shiftData) {
        setShift(shiftData);
        setOverrides({
          paidHoursOverride: shiftData.paidHoursOverride?.toString() || '',
          billedHoursOverride: shiftData.billedHoursOverride?.toString() || '',
          payRateOverride: shiftData.payRateOverride?.toString() || '',
          billRateOverride: shiftData.billRateOverride?.toString() || '',
          travelMiles: shiftData.travelMiles?.toString() || '',
          errandMiles: shiftData.errandMiles?.toString() || '',
          isOvertime: shiftData.isOvertime === 1,
          isWeekend: shiftData.isWeekend === 1,
          isCoupleCare: shiftData.isCoupleCare === 1,
          documentation: shiftData.documentation || '',
          statusNotes: shiftData.statusNotes || ''
        });
      }
    } catch (error) {
      console.error('Error loading shift:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePay = async () => {
    try {
      const response = await fetch('/api/accounting/calculate-pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shiftId: id })
      });
      const data = await response.json();
      setPayCalc(data);
    } catch (error) {
      console.error('Error calculating pay:', error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch(`/api/accounting/shift-overrides/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paidHoursOverride: overrides.paidHoursOverride ? parseFloat(overrides.paidHoursOverride) : null,
          billedHoursOverride: overrides.billedHoursOverride ? parseFloat(overrides.billedHoursOverride) : null,
          payRateOverride: overrides.payRateOverride ? parseFloat(overrides.payRateOverride) : null,
          billRateOverride: overrides.billRateOverride ? parseFloat(overrides.billRateOverride) : null,
          travelMiles: overrides.travelMiles ? parseFloat(overrides.travelMiles) : null,
          errandMiles: overrides.errandMiles ? parseFloat(overrides.errandMiles) : null,
          isOvertime: overrides.isOvertime,
          isWeekend: overrides.isWeekend,
          isCoupleCare: overrides.isCoupleCare
        })
      });

      await fetch(`/api/shifts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentation: overrides.documentation,
          statusNotes: overrides.statusNotes
        })
      });

      await loadShift();
      await calculatePay();
    } catch (error) {
      console.error('Error saving:', error);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (shift) {
      calculatePay();
    }
  }, [shift]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading shift...</p>
        </div>
      </div>
    );
  }

  if (!shift) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600">Shift not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin/scheduling" 
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-700" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Shift Details & Overrides</h1>
                <p className="text-sm text-slate-600">
                  {shift.clientFirstName} {shift.clientLastName} • {shift.caregiverFirstName} {shift.caregiverLastName}
                </p>
              </div>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Shift Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hours & Pay Overrides */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Hours & Pay Overrides</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Paid Hours Override
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={overrides.paidHoursOverride}
                    onChange={(e) => setOverrides({...overrides, paidHoursOverride: e.target.value})}
                    placeholder="Auto-calculated"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Billed Hours Override
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={overrides.billedHoursOverride}
                    onChange={(e) => setOverrides({...overrides, billedHoursOverride: e.target.value})}
                    placeholder="Auto-calculated"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Pay Rate Override ($/hr)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="number"
                      step="0.01"
                      value={overrides.payRateOverride}
                      onChange={(e) => setOverrides({...overrides, payRateOverride: e.target.value})}
                      placeholder="Standard rate"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Bill Rate Override ($/hr)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="number"
                      step="0.01"
                      value={overrides.billRateOverride}
                      onChange={(e) => setOverrides({...overrides, billRateOverride: e.target.value})}
                      placeholder="Standard rate"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Mileage */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <Car className="w-5 h-5 text-green-600" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Mileage & Travel</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Travel Miles (Between Clients)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={overrides.travelMiles}
                    onChange={(e) => setOverrides({...overrides, travelMiles: e.target.value})}
                    placeholder="0.0"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Errand Miles
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={overrides.errandMiles}
                    onChange={(e) => setOverrides({...overrides, errandMiles: e.target.value})}
                    placeholder="0.0"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>
            </div>

            {/* Pay Multipliers */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Pay Multipliers</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 bg-orange-50 rounded-xl border border-orange-200 cursor-pointer hover:bg-orange-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={overrides.isOvertime}
                    onChange={(e) => setOverrides({...overrides, isOvertime: e.target.checked})}
                    className="w-5 h-5 rounded border-orange-300 text-orange-600 focus:ring-orange-500"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-orange-900">Overtime Shift</div>
                    <div className="text-xs text-orange-700">Apply overtime multiplier (typically 1.5x)</div>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl border border-purple-200 cursor-pointer hover:bg-purple-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={overrides.isWeekend}
                    onChange={(e) => setOverrides({...overrides, isWeekend: e.target.checked})}
                    className="w-5 h-5 rounded border-purple-300 text-purple-600 focus:ring-purple-500"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-purple-900">Weekend Shift</div>
                    <div className="text-xs text-purple-700">Apply weekend multiplier</div>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200 cursor-pointer hover:bg-blue-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={overrides.isCoupleCare}
                    onChange={(e) => setOverrides({...overrides, isCoupleCare: e.target.checked})}
                    className="w-5 h-5 rounded border-blue-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-blue-900">Couple Care</div>
                    <div className="text-xs text-blue-700">Apply couple care multiplier</div>
                  </div>
                </label>
              </div>
            </div>

            {/* Documentation */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-slate-600" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Documentation & Notes</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Shift Documentation
                  </label>
                  <textarea
                    value={overrides.documentation}
                    onChange={(e) => setOverrides({...overrides, documentation: e.target.value})}
                    rows={4}
                    placeholder="Document any special circumstances or details about this shift..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Status Notes
                  </label>
                  <textarea
                    value={overrides.statusNotes}
                    onChange={(e) => setOverrides({...overrides, statusNotes: e.target.value})}
                    rows={3}
                    placeholder="Notes about shift status changes..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Pay Calculation Sidebar */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-xl sticky top-24">
              <div className="flex items-center gap-3 mb-6">
                <Calculator className="w-6 h-6" />
                <h2 className="text-lg font-bold">Pay Calculation</h2>
              </div>

              {payCalc ? (
                <div className="space-y-4">
                  <div className="pb-3 border-b border-white/20">
                    <p className="text-xs text-blue-100 mb-1">Paid Hours</p>
                    <p className="text-2xl font-bold">{payCalc.paidHours.toFixed(2)} hrs</p>
                  </div>
                  <div className="pb-3 border-b border-white/20">
                    <p className="text-xs text-blue-100 mb-1">Effective Pay Rate</p>
                    <p className="text-2xl font-bold">${payCalc.payRate.toFixed(2)}/hr</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-100">Base Pay</span>
                      <span className="font-bold">${payCalc.basePay.toFixed(2)}</span>
                    </div>
                    {payCalc.travelPay > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-100">Travel Pay</span>
                        <span className="font-bold">${payCalc.travelPay.toFixed(2)}</span>
                      </div>
                    )}
                    {payCalc.mileageReimbursement > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-blue-100">Mileage</span>
                        <span className="font-bold">${payCalc.mileageReimbursement.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                  <div className="pt-3 border-t border-white/40">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold">Total Pay</span>
                      <span className="text-3xl font-bold">${payCalc.totalPay.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  <p className="text-sm text-blue-100">Calculating...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
