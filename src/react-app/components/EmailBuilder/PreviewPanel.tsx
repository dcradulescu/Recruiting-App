import { Monitor, Smartphone } from "lucide-react";
import { Section } from "./types";
import { useState } from "react";

interface PreviewPanelProps {
  sections: Section[];
  globalStyles: any;
}

export default function PreviewPanel({ sections, globalStyles }: PreviewPanelProps) {
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

  const renderBlockPreview = (block: any) => {
    const blockStyle = {
      padding: block.style.padding || '12px',
      margin: block.style.margin || '0',
      backgroundColor: block.style.backgroundColor || 'transparent',
      borderRadius: block.style.borderRadius || '0',
      textAlign: block.style.textAlign || 'left'
    };

    switch (block.type) {
      case 'heading':
        return (
          <h2 style={{
            ...blockStyle,
            fontSize: block.style.fontSize || '24px',
            fontWeight: block.style.fontWeight || '600',
            color: block.style.color || '#18181b',
            margin: 0,
            lineHeight: block.style.lineHeight || '1.3'
          }}>
            {block.content.text || 'Heading Text'}
          </h2>
        );

      case 'text':
        return (
          <p style={{
            ...blockStyle,
            fontSize: block.style.fontSize || '16px',
            color: block.style.color || '#3f3f46',
            margin: 0,
            lineHeight: block.style.lineHeight || '1.6'
          }}>
            {block.content.text || 'Enter your text here...'}
          </p>
        );

      case 'image':
        const imageContent = (
          <img 
            src={block.content.url || 'https://via.placeholder.com/600x300'} 
            alt={block.content.alt || 'Image'}
            style={{
              maxWidth: '100%',
              height: 'auto',
              borderRadius: block.style.borderRadius || '0',
              border: block.style.border || 'none',
              display: 'block'
            }}
          />
        );

        return (
          <div style={blockStyle}>
            {block.content.link ? (
              <a href={block.content.link}>{imageContent}</a>
            ) : imageContent}
          </div>
        );

      case 'button':
        return (
          <div style={blockStyle}>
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
                fontWeight: block.style.fontWeight || '600'
              }}
            >
              {block.content.text || 'Click Here'}
            </a>
          </div>
        );

      case 'divider':
        return (
          <div style={blockStyle}>
            <hr style={{
              border: 'none',
              borderTop: `${block.content.thickness || '1'}px ${block.content.style || 'solid'} ${block.style.color || '#e4e4e7'}`,
              margin: 0
            }} />
          </div>
        );

      case 'spacer':
        return (
          <div style={{
            height: `${block.content.height || '20'}px`,
            backgroundColor: 'transparent'
          }} />
        );

      case 'social':
        const links = block.content.links || [];
        return (
          <div style={blockStyle}>
            <div style={{ 
              display: 'flex', 
              gap: '12px', 
              justifyContent: block.style.textAlign || 'center',
              flexWrap: 'wrap'
            }}>
              {links.map((link: any, idx: number) => (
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
                    textDecoration: 'none',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}
                >
                  {link.platform.charAt(0).toUpperCase()}
                </a>
              ))}
            </div>
          </div>
        );

      case 'video':
        return (
          <div style={blockStyle}>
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
          </div>
        );

      case 'html':
        return (
          <div 
            style={blockStyle}
            dangerouslySetInnerHTML={{ __html: block.content.html || '<p>Custom HTML</p>' }}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* View Mode Toggle */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-center gap-2">
        <button
          onClick={() => setViewMode('desktop')}
          className={`px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors ${
            viewMode === 'desktop'
              ? 'bg-va-blue text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Monitor className="w-4 h-4" />
          <span className="text-sm font-medium">Desktop</span>
        </button>
        <button
          onClick={() => setViewMode('mobile')}
          className={`px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors ${
            viewMode === 'mobile'
              ? 'bg-va-blue text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span className="text-sm font-medium">Mobile</span>
        </button>
      </div>

      {/* Preview Area */}
      <div className="flex-1 overflow-auto p-8">
        <div 
          className="mx-auto bg-white shadow-lg transition-all duration-300"
          style={{
            maxWidth: viewMode === 'desktop' ? '600px' : '375px',
            fontFamily: globalStyles.fontFamily || 'Arial, sans-serif'
          }}
        >
          <div style={{ backgroundColor: globalStyles.backgroundColor || '#f5f5f5' }}>
            <div style={{ maxWidth: globalStyles.contentWidth || '600px', margin: '0 auto' }}>
              {sections.map((section) => (
                <div
                  key={section.id}
                  style={{
                    backgroundColor: section.style.backgroundColor || 'transparent',
                    padding: section.style.padding || '20px'
                  }}
                >
                  {section.columns === 1 ? (
                    <div>
                      {section.blocks.map((block) => (
                        <div key={block.id}>
                          {renderBlockPreview(block)}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <table cellPadding="0" cellSpacing="0" border={0} width="100%">
                      <tbody>
                        <tr>
                          {Array.from({ length: section.columns }).map((_, colIdx) => {
                            const blocksInColumn = section.blocks.filter((_, idx) => idx % section.columns === colIdx);
                            return (
                              <td key={colIdx} valign="top" width={`${100 / section.columns}%`} style={{ padding: '0 10px' }}>
                                {blocksInColumn.map((block) => (
                                  <div key={block.id}>
                                    {renderBlockPreview(block)}
                                  </div>
                                ))}
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
