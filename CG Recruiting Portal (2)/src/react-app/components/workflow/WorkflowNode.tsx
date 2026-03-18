import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Mail, Clock, Settings, Filter, Tag, AlertTriangle, CheckCircle, Phone } from 'lucide-react';

export const WorkflowNode = memo(({ data, selected }: NodeProps) => {
  const getIcon = () => {
    switch (data.type) {
      case 'send_email':
        return <Mail className="w-5 h-5" />;
      case 'send_sms':
        return <Phone className="w-5 h-5" />;
      case 'delay':
        return <Clock className="w-5 h-5" />;
      case 'update_status':
        return <Settings className="w-5 h-5" />;
      case 'add_tag':
        return <Tag className="w-5 h-5" />;
      case 'conditional':
        return <Filter className="w-5 h-5" />;
      case 'error_handler':
        return <AlertTriangle className="w-5 h-5" />;
      default:
        return <CheckCircle className="w-5 h-5" />;
    }
  };

  const getColor = () => {
    switch (data.type) {
      case 'send_email':
        return 'from-blue-500 to-blue-600';
      case 'send_sms':
        return 'from-green-500 to-green-600';
      case 'delay':
        return 'from-gray-500 to-gray-600';
      case 'update_status':
        return 'from-purple-500 to-purple-600';
      case 'add_tag':
        return 'from-pink-500 to-pink-600';
      case 'conditional':
        return 'from-orange-500 to-orange-600';
      case 'error_handler':
        return 'from-red-500 to-red-600';
      default:
        return 'from-indigo-500 to-indigo-600';
    }
  };

  const borderColor = selected ? 'border-va-blue shadow-xl' : 'border-gray-300';

  return (
    <div className={`px-4 py-3 shadow-lg rounded-lg bg-white border-2 ${borderColor} min-w-[200px] transition-all hover:shadow-xl`}>
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 !bg-gray-400"
      />
      
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg bg-gradient-to-br ${getColor()} text-white`}>
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-900 text-sm truncate">
            {data.label}
          </div>
          {data.description && (
            <div className="text-xs text-gray-500 truncate">
              {data.description}
            </div>
          )}
        </div>
      </div>

      {data.type === 'conditional' && (
        <>
          <Handle
            type="source"
            position={Position.Bottom}
            id="true"
            className="w-3 h-3 !bg-green-500 !left-[25%]"
          />
          <Handle
            type="source"
            position={Position.Bottom}
            id="false"
            className="w-3 h-3 !bg-red-500 !left-[75%]"
          />
          <div className="flex justify-between text-xs mt-2 px-1">
            <span className="text-green-600 font-medium">Yes</span>
            <span className="text-red-600 font-medium">No</span>
          </div>
        </>
      )}

      {data.type !== 'conditional' && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 !bg-gray-400"
        />
      )}
    </div>
  );
});

WorkflowNode.displayName = 'WorkflowNode';

export const TriggerNode = memo(({ data, selected }: NodeProps) => {
  const borderColor = selected ? 'border-va-blue shadow-xl' : 'border-gray-300';

  return (
    <div className={`px-5 py-4 shadow-lg rounded-xl bg-gradient-to-br from-va-blue to-blue-600 border-2 ${borderColor} min-w-[220px] transition-all hover:shadow-xl`}>
      <div className="flex items-center gap-3 text-white">
        <div className="p-2 bg-white bg-opacity-20 rounded-lg">
          <CheckCircle className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <div className="text-xs font-medium opacity-90 uppercase tracking-wide">
            Workflow Trigger
          </div>
          <div className="font-bold text-base mt-0.5">
            {data.label}
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-3 h-3 !bg-white"
      />
    </div>
  );
});

TriggerNode.displayName = 'TriggerNode';
