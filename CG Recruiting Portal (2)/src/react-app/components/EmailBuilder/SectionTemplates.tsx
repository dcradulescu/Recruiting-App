import { Layout, FileText, Mail, MessageSquare } from "lucide-react";
import { Section } from "./types";

interface SectionTemplate {
  id: string;
  name: string;
  icon: any;
  preview: string;
  template: Partial<Section>;
}

const sectionTemplates: SectionTemplate[] = [
  {
    id: 'header-logo',
    name: 'Header with Logo',
    icon: Layout,
    preview: 'Logo + Text',
    template: {
      columns: 1,
      style: {
        backgroundColor: '#1a5a96',
        padding: '30px 20px',
        textAlign: 'center'
      }
    }
  },
  {
    id: 'hero-cta',
    name: 'Hero with CTA',
    icon: FileText,
    preview: 'Heading + Text + Button',
    template: {
      columns: 1,
      style: {
        backgroundColor: '#f0f8ff',
        padding: '40px 20px',
        textAlign: 'center'
      }
    }
  },
  {
    id: 'two-column',
    name: 'Two Columns',
    icon: Layout,
    preview: 'Image + Text',
    template: {
      columns: 2,
      style: {
        backgroundColor: '#ffffff',
        padding: '30px 20px'
      }
    }
  },
  {
    id: 'testimonial',
    name: 'Testimonial',
    icon: MessageSquare,
    preview: 'Quote + Name',
    template: {
      columns: 1,
      style: {
        backgroundColor: '#fffde7',
        padding: '30px 40px',
        textAlign: 'center'
      }
    }
  },
  {
    id: 'footer',
    name: 'Footer',
    icon: Mail,
    preview: 'Social + Contact',
    template: {
      columns: 1,
      style: {
        backgroundColor: '#238C7A',
        padding: '20px',
        textAlign: 'center'
      }
    }
  }
];

interface SectionTemplatesProps {
  onAddSection: (template: Partial<Section>) => void;
}

export default function SectionTemplates({ onAddSection }: SectionTemplatesProps) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-semibold text-gray-700 mb-3">Section Templates</div>
      
      <div className="space-y-2">
        {sectionTemplates.map((template) => (
          <button
            key={template.id}
            onClick={() => onAddSection(template.template)}
            className="w-full p-3 bg-white border border-gray-200 rounded-lg hover:border-va-blue hover:bg-blue-50 transition-all group text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-100 rounded group-hover:bg-va-blue group-hover:text-white transition-colors">
                <template.icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-700 group-hover:text-va-blue">
                  {template.name}
                </div>
                <div className="text-xs text-gray-500">
                  {template.preview}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
