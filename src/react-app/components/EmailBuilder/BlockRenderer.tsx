import { Block } from "./types";
import { GripVertical, Edit2, Trash2, Copy } from "lucide-react";

interface BlockRendererProps {
  block: Block;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  dragHandleProps?: any;
}

export default function BlockRenderer({
  block,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onDuplicate,
  dragHandleProps
}: BlockRendererProps) {
  
  const renderBlockContent = () => {
    switch (block.type) {
      case 'heading':
        return (
          <h2 
            style={{
              fontSize: block.style.fontSize || '24px',
              fontWeight: block.style.fontWeight || '600',
              color: block.style.color || '#18181b',
              textAlign: block.style.textAlign || 'left',
              margin: 0,
              lineHeight: block.style.lineHeight || '1.3'
            }}
          >
            {block.content.text || 'Heading Text'}
          </h2>
        );
      
      case 'text':
        return (
          <p 
            style={{
              fontSize: block.style.fontSize || '16px',
              color: block.style.color || '#3f3f46',
              textAlign: block.style.textAlign || 'left',
              margin: 0,
              lineHeight: block.style.lineHeight || '1.6'
            }}
          >
            {block.content.text || 'Enter your text here...'}
          </p>
        );
      
      case 'image':
        return (
          <img 
            src={block.content.url || 'https://via.placeholder.com/600x300'} 
            alt={block.content.alt || 'Image'}
            style={{
              maxWidth: '100%',
              height: 'auto',
              borderRadius: block.style.borderRadius || '0',
              border: block.style.border || 'none'
            }}
          />
        );
      
      case 'button':
        return (
          <a
            href={block.content.url || '#'}
            style={{
              display: 'inline-block',
              padding: '12px 32px',
              backgroundColor: block.style.backgroundColor || '#1a5a96',
              color: block.style.color || '#ffffff',
              textDecoration: 'none',
              borderRadius: block.style.borderRadius || '6px',
              fontSize: block.style.fontSize || '16px',
              fontWeight: block.style.fontWeight || '600',
              textAlign: 'center'
            }}
          >
            {block.content.text || 'Click Here'}
          </a>
        );
      
      case 'divider':
        return (
          <hr 
            style={{
              border: 'none',
              borderTop: `${block.content.thickness || '1'}px ${block.content.style || 'solid'} ${block.style.color || '#e4e4e7'}`,
              margin: 0
            }}
          />
        );
      
      case 'spacer':
        return (
          <div 
            style={{
              height: `${block.content.height || '20'}px`,
              backgroundColor: 'transparent'
            }}
          />
        );
      
      case 'social':
        const socialLinks = block.content.links || [
          { platform: 'facebook', url: '#' },
          { platform: 'twitter', url: '#' },
          { platform: 'linkedin', url: '#' }
        ];
        
        return (
          <div style={{ display: 'flex', gap: '12px', justifyContent: block.style.textAlign || 'center' }}>
            {socialLinks.map((link: any, idx: number) => (
              <a 
                key={idx}
                href={link.url}
                style={{
                  display: 'inline-block',
                  width: '36px',
                  height: '36px',
                  backgroundColor: '#4b5563',
                  borderRadius: '50%',
                  textAlign: 'center',
                  lineHeight: '36px',
                  color: '#ffffff',
                  textDecoration: 'none'
                }}
              >
                {link.platform.charAt(0).toUpperCase()}
              </a>
            ))}
          </div>
        );
      
      case 'video':
        return (
          <a 
            href={block.content.url || '#'}
            style={{ display: 'block', position: 'relative' }}
          >
            <img 
              src={block.content.thumbnail || 'https://via.placeholder.com/600x338'}
              alt="Video thumbnail"
              style={{ maxWidth: '100%', height: 'auto', borderRadius: block.style.borderRadius || '8px' }}
            />
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '64px',
              height: '64px',
              backgroundColor: 'rgba(0,0,0,0.7)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div style={{ 
                width: 0,
                height: 0,
                borderLeft: '16px solid white',
                borderTop: '10px solid transparent',
                borderBottom: '10px solid transparent',
                marginLeft: '4px'
              }} />
            </div>
          </a>
        );
      
      case 'html':
        return (
          <div 
            dangerouslySetInnerHTML={{ __html: block.content.html || '<p>Custom HTML</p>' }}
          />
        );
      
      default:
        return <div>Unknown block type</div>;
    }
  };

  return (
    <div
      onClick={onSelect}
      className={`relative group ${isSelected ? 'ring-2 ring-va-blue' : 'hover:ring-1 hover:ring-gray-300'}`}
      style={{
        padding: block.style.padding || '12px',
        margin: block.style.margin || '0',
        backgroundColor: block.style.backgroundColor || 'transparent',
        borderRadius: block.style.borderRadius || '0',
        textAlign: block.style.textAlign || 'left',
        cursor: 'pointer'
      }}
    >
      {/* Toolbar */}
      <div className={`absolute -top-10 left-0 right-0 flex items-center gap-2 bg-white shadow-lg rounded-t-lg px-3 py-2 border border-gray-200 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity z-10`}>
        <div {...dragHandleProps} className="cursor-move">
          <GripVertical className="w-4 h-4 text-gray-400" />
        </div>
        <div className="text-xs text-gray-500 font-medium flex-1">
          {block.type.charAt(0).toUpperCase() + block.type.slice(1)}
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          className="p-1 hover:bg-gray-100 rounded"
          title="Edit"
        >
          <Edit2 className="w-4 h-4 text-gray-600" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
          className="p-1 hover:bg-gray-100 rounded"
          title="Duplicate"
        >
          <Copy className="w-4 h-4 text-gray-600" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1 hover:bg-red-50 rounded"
          title="Delete"
        >
          <Trash2 className="w-4 h-4 text-red-600" />
        </button>
      </div>

      {/* Block Content */}
      {renderBlockContent()}
    </div>
  );
}
