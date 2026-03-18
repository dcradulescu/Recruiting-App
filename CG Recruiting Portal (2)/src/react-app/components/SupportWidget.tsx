import { useState } from "react";
import { HelpCircle, Mail, Phone, Send, CheckCircle, Loader2, ExternalLink, Clock } from "lucide-react";

interface SupportWidgetProps {
  userType: "admin" | "recruiter" | "candidate";
  userEmail?: string;
  userName?: string;
}

interface SupportTicket {
  subject: string;
  message: string;
  priority: "low" | "medium" | "high";
  category: string;
}

const supportCategories: Record<string, string[]> = {
  admin: [
    "System Configuration",
    "User Management",
    "Integration Issues",
    "Reporting & Analytics",
    "Billing & Subscription",
    "Security Concerns",
    "Other",
  ],
  recruiter: [
    "Candidate Management",
    "Interview Scheduling",
    "Communication Tools",
    "Pipeline Issues",
    "Reports & Metrics",
    "Training Request",
    "Other",
  ],
  candidate: [
    "Application Status",
    "Interview Scheduling",
    "Document Upload",
    "Account Access",
    "Technical Issues",
    "General Question",
    "Other",
  ],
};

const contactInfo = {
  email: "support@scvisitingangels.com",
  phone: "(843) 353-7200",
  hours: "Monday - Friday, 8am - 6pm EST",
};

export default function SupportWidget({
  userType,
  userEmail,
  userName,
}: SupportWidgetProps) {
  const [activeTab, setActiveTab] = useState<"contact" | "ticket">("contact");
  const [ticket, setTicket] = useState<SupportTicket>({
    subject: "",
    message: "",
    priority: "medium",
    category: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...ticket,
          userEmail,
          userName,
          userType,
        }),
      });
      setSubmitted(true);
    } catch (error) {
      console.error("Error submitting ticket:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTicket({
      subject: "",
      message: "",
      priority: "medium",
      category: "",
    });
    setSubmitted(false);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 bg-gradient-to-r from-va-blue to-va-green">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/20 rounded-lg">
            <HelpCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Help & Support</h2>
            <p className="text-sm text-white/80">We're here to help you succeed</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab("contact")}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === "contact"
              ? "text-va-blue border-b-2 border-va-blue bg-blue-50/50"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Contact Info
        </button>
        <button
          onClick={() => setActiveTab("ticket")}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === "ticket"
              ? "text-va-blue border-b-2 border-va-blue bg-blue-50/50"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Submit Ticket
        </button>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === "contact" && (
          <div className="space-y-6">
            {/* Contact Methods */}
            <div className="space-y-4">
              <a
                href={`mailto:${contactInfo.email}`}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="p-3 bg-va-blue/10 rounded-lg">
                  <Mail className="w-6 h-6 text-va-blue" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Email Support</p>
                  <p className="text-sm text-va-blue">{contactInfo.email}</p>
                </div>
                <ExternalLink className="w-5 h-5 text-gray-400" />
              </a>

              <a
                href={`tel:${contactInfo.phone.replace(/\D/g, "")}`}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="p-3 bg-va-green/10 rounded-lg">
                  <Phone className="w-6 h-6 text-va-green" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">Phone Support</p>
                  <p className="text-sm text-va-green">{contactInfo.phone}</p>
                </div>
                <ExternalLink className="w-5 h-5 text-gray-400" />
              </a>
            </div>

            {/* Support Hours */}
            <div className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-800">Support Hours</p>
                <p className="text-sm text-yellow-700">{contactInfo.hours}</p>
              </div>
            </div>

            {/* Quick Tips */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Quick Tips</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-va-green mt-0.5 flex-shrink-0" />
                  <span>Check our Knowledge Base for instant answers</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-va-green mt-0.5 flex-shrink-0" />
                  <span>Include screenshots when reporting issues</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-va-green mt-0.5 flex-shrink-0" />
                  <span>Provide your account email for faster assistance</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === "ticket" && (
          <>
            {submitted ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Ticket Submitted!</h3>
                <p className="text-gray-600 mb-6">
                  We'll get back to you within 24 hours at{" "}
                  <span className="font-medium">{userEmail || "your email"}</span>
                </p>
                <button
                  onClick={resetForm}
                  className="px-4 py-2 bg-va-blue text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Submit Another Ticket
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={ticket.category}
                    onChange={(e) => setTicket({ ...ticket, category: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-va-blue/20 focus:border-va-blue"
                  >
                    <option value="">Select a category</option>
                    {supportCategories[userType].map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={ticket.subject}
                    onChange={(e) => setTicket({ ...ticket, subject: e.target.value })}
                    required
                    placeholder="Brief description of your issue"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-va-blue/20 focus:border-va-blue"
                  />
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <div className="flex gap-2">
                    {(["low", "medium", "high"] as const).map((priority) => (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setTicket({ ...ticket, priority })}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${
                          ticket.priority === priority
                            ? priority === "high"
                              ? "bg-red-100 border-red-300 text-red-700"
                              : priority === "medium"
                              ? "bg-yellow-100 border-yellow-300 text-yellow-700"
                              : "bg-green-100 border-green-300 text-green-700"
                            : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {priority.charAt(0).toUpperCase() + priority.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message
                  </label>
                  <textarea
                    value={ticket.message}
                    onChange={(e) => setTicket({ ...ticket, message: e.target.value })}
                    required
                    rows={5}
                    placeholder="Please describe your issue in detail..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-va-blue/20 focus:border-va-blue resize-none"
                  />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full px-4 py-3 bg-va-blue text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition-colors flex items-center justify-center gap-2 font-semibold"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Submit Ticket
                    </>
                  )}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
