import { Mail, Clock, Settings, Filter, Tag, AlertTriangle, Phone } from 'lucide-react';

interface NodeType {
  type: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const nodeTypes: NodeType[] = [
  {
    type: 'send_email',
    label: 'Send Email',
    icon: <Mail className="w-5 h-5" />,
    color: 'from-blue-500 to-blue-600',
    description: 'Send an email to the candidate',
  },
  {
    type: 'send_sms',
    label: 'Send SMS',
    icon: <Phone className="w-5 h-5" />,
    color: 'from-green-500 to-green-600',
    description: 'Send a text message',
  },
  {
    type: 'delay',
    label: 'Wait/Delay',
    icon: <Clock className="w-5 h-5" />,
    color: 'from-gray-500 to-gray-600',
    description: 'Wait for a specified time',
  },
  {
    type: 'update_status',
    label: 'Update Status',
    icon: <Settings className="w-5 h-5" />,
    color: 'from-purple-500 to-purple-600',
    description: 'Change candidate status',
  },
  {
    type: 'add_tag',
    label: 'Add Tag',
    icon: <Tag className="w-5 h-5" />,
    color: 'from-pink-500 to-pink-600',
    description: 'Add a tag to the candidate',
  },
  {
    type: 'conditional',
    label: 'If/Then Branch',
    icon: <Filter className="w-5 h-5" />,
    color: 'from-orange-500 to-orange-600',
    description: 'Split workflow based on conditions',
  },
  {
    type: 'error_handler',
    label: 'Error Handler',
    icon: <AlertTriangle className="w-5 h-5" />,
    color: 'from-red-500 to-red-600',
    description: 'Handle workflow errors',
  },
];

interface NodePaletteProps {
  onAddNode: (type: string) => void;
}

export default function NodePalette({ onAddNode }: NodePaletteProps) {
  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4">
      <h3 className="font-bold text-gray-900 mb-3">Add Action</h3>
      <div className="space-y-2">
        {nodeTypes.map((node) => (
          <button
            key={node.type}
            onClick={() => onAddNode(node.type)}
            className="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-va-blue hover:bg-blue-50 transition-all group"
            title={node.description}
          >
            <div className={`p-2 rounded-lg bg-gradient-to-br ${node.color} text-white flex-shrink-0`}>
              {node.icon}
            </div>
            <div className="text-left flex-1 min-w-0">
              <div className="font-medium text-gray-900 text-sm group-hover:text-va-blue transition-colors">
                {node.label}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {node.description}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
