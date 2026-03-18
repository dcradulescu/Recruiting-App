import { Type, CheckSquare, Calendar, Mail, Phone } from "lucide-react";

export default function PDFFieldPalette({ onSelectField }: { onSelectField: (fieldType: string, fieldKey: string) => void }) {
  const fieldTypes = [
    { 
      type: "text", 
      label: "Text Field", 
      icon: <Type className="w-5 h-5" />,
      fields: [
        { key: "firstName", label: "First Name" },
        { key: "lastName", label: "Last Name" },
        { key: "address1", label: "Address Line 1" },
        { key: "city", label: "City" },
        { key: "state", label: "State" },
        { key: "zip", label: "ZIP Code" }
      ]
    },
    { 
      type: "checkbox", 
      label: "Checkbox", 
      icon: <CheckSquare className="w-5 h-5" />,
      fields: [
        { key: "hasCNA", label: "Has CNA Certification" },
        { key: "hasCPR", label: "Has CPR Certification" },
        { key: "ownVehicle", label: "Own Vehicle" }
      ]
    },
    { 
      type: "date", 
      label: "Date", 
      icon: <Calendar className="w-5 h-5" />,
      fields: [
        { key: "dob", label: "Date of Birth" },
        { key: "startDate", label: "Start Date" }
      ]
    },
    { 
      type: "email", 
      label: "Email", 
      icon: <Mail className="w-5 h-5" />,
      fields: [
        { key: "email", label: "Email Address" }
      ]
    },
    { 
      type: "phone", 
      label: "Phone", 
      icon: <Phone className="w-5 h-5" />,
      fields: [
        { key: "phone", label: "Phone Number" },
        { key: "emergencyPhone", label: "Emergency Phone" }
      ]
    }
  ];

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
      <h3 className="text-lg font-bold text-slate-900 mb-4">Field Palette</h3>
      <div className="space-y-4">
        {fieldTypes.map((category) => (
          <div key={category.type}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                {category.icon}
              </div>
              <h4 className="text-sm font-semibold text-slate-700">{category.label}</h4>
            </div>
            <div className="space-y-1 ml-10">
              {category.fields.map((field) => (
                <button
                  key={field.key}
                  onClick={() => onSelectField(category.type, field.key)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50 text-sm text-slate-600 hover:text-blue-700 transition-colors"
                >
                  {field.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
