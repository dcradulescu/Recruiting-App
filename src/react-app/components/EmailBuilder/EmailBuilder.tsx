import { useState } from "react";
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Save, Eye, Code, Settings, Undo, Redo, Plus, Trash2 } from "lucide-react";

import { Section, Block, BlockType, EmailTemplate } from "./types";
import ContentBlocks from "./ContentBlocks";
import SectionTemplates from "./SectionTemplates";
import BlockRenderer from "./BlockRenderer";
import BlockEditor from "./BlockEditor";
import PreviewPanel from "./PreviewPanel";
import { generateEmailHtml } from "./generateHtml";

interface EmailBuilderProps {
  initialTemplate?: EmailTemplate;
  onSave: (template: EmailTemplate, html: string, plainText: string) => void;
  onCancel?: () => void;
}

// Sortable Section Component
function SortableSection({ 
  section, 
  onDelete, 
  onSelectBlock,
  selectedBlockId,
  onEditBlock,
  onDeleteBlock,
  onDuplicateBlock
}: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  return (
    <div ref={setNodeRef} style={style} className="mb-4">
      <div className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden">
        {/* Section Header */}
        <div className="bg-gray-50 px-4 py-2 flex items-center justify-between border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div {...attributes} {...listeners} className="cursor-move">
              <div className="w-6 h-6 flex items-center justify-center">
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                <div className="w-1 h-1 bg-gray-400 rounded-full ml-1"></div>
              </div>
            </div>
            <span className="text-sm font-medium text-gray-700">
              Section ({section.columns} column{section.columns > 1 ? 's' : ''})
            </span>
          </div>
          <button
            onClick={() => onDelete(section.id)}
            className="p-1 hover:bg-red-50 rounded transition-colors"
            title="Delete section"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>

        {/* Section Content */}
        <div 
          className="p-4"
          style={{
            backgroundColor: section.style.backgroundColor || 'transparent',
            padding: section.style.padding || '20px'
          }}
        >
          {section.blocks.map((block: Block) => (
            <BlockRenderer
              key={block.id}
              block={block}
              isSelected={selectedBlockId === block.id}
              onSelect={() => onSelectBlock(block.id)}
              onEdit={() => onEditBlock(section.id, block.id)}
              onDelete={() => onDeleteBlock(section.id, block.id)}
              onDuplicate={() => onDuplicateBlock(section.id, block.id)}
            />
          ))}
          
          {section.blocks.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">
              Drag blocks here to start building
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EmailBuilder({ initialTemplate, onSave, onCancel }: EmailBuilderProps) {
  const [template, setTemplate] = useState<EmailTemplate>(
    initialTemplate || {
      sections: [],
      globalStyles: {
        backgroundColor: '#f5f5f5',
        contentWidth: '600px',
        fontFamily: 'Arial, sans-serif'
      }
    }
  );

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [editingBlock, setEditingBlock] = useState<{ sectionId: string; block: Block } | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showHtml, setShowHtml] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [history, setHistory] = useState<EmailTemplate[]>([template]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates
    })
  );

  // Save to history on changes
  const updateTemplate = (newTemplate: EmailTemplate) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newTemplate);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setTemplate(newTemplate);
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setTemplate(history[historyIndex - 1]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setTemplate(history[historyIndex + 1]);
    }
  };

  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const addBlock = (type: BlockType, sectionId?: string) => {
    const newBlock: Block = {
      id: generateId(),
      type,
      content: getDefaultContent(type),
      style: getDefaultStyle(type)
    };

    const newSections = [...template.sections];
    
    if (sectionId) {
      const sectionIndex = newSections.findIndex(s => s.id === sectionId);
      if (sectionIndex !== -1) {
        newSections[sectionIndex].blocks.push(newBlock);
      }
    } else {
      // Add to last section or create new section
      if (newSections.length === 0) {
        newSections.push({
          id: generateId(),
          blocks: [newBlock],
          columns: 1,
          style: {}
        });
      } else {
        newSections[newSections.length - 1].blocks.push(newBlock);
      }
    }

    updateTemplate({ ...template, sections: newSections });
  };

  const addSection = (templateSection: Partial<Section>) => {
    const newSection: Section = {
      id: generateId(),
      blocks: [],
      columns: templateSection.columns || 1,
      style: templateSection.style || {}
    };

    updateTemplate({
      ...template,
      sections: [...template.sections, newSection]
    });
  };

  const deleteSection = (sectionId: string) => {
    updateTemplate({
      ...template,
      sections: template.sections.filter(s => s.id !== sectionId)
    });
  };

  const deleteBlock = (sectionId: string, blockId: string) => {
    const newSections = template.sections.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          blocks: section.blocks.filter(b => b.id !== blockId)
        };
      }
      return section;
    });

    updateTemplate({ ...template, sections: newSections });
    if (selectedBlockId === blockId) {
      setSelectedBlockId(null);
    }
  };

  const duplicateBlock = (sectionId: string, blockId: string) => {
    const newSections = template.sections.map(section => {
      if (section.id === sectionId) {
        const blockIndex = section.blocks.findIndex(b => b.id === blockId);
        if (blockIndex !== -1) {
          const originalBlock = section.blocks[blockIndex];
          const duplicatedBlock = {
            ...JSON.parse(JSON.stringify(originalBlock)),
            id: generateId()
          };
          const newBlocks = [...section.blocks];
          newBlocks.splice(blockIndex + 1, 0, duplicatedBlock);
          return { ...section, blocks: newBlocks };
        }
      }
      return section;
    });

    updateTemplate({ ...template, sections: newSections });
  };

  const updateBlock = (sectionId: string, updatedBlock: Block) => {
    const newSections = template.sections.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          blocks: section.blocks.map(b => b.id === updatedBlock.id ? updatedBlock : b)
        };
      }
      return section;
    });

    updateTemplate({ ...template, sections: newSections });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      const oldIndex = template.sections.findIndex(s => s.id === active.id);
      const newIndex = template.sections.findIndex(s => s.id === over.id);
      
      updateTemplate({
        ...template,
        sections: arrayMove(template.sections, oldIndex, newIndex)
      });
    }
  };

  const handleSave = () => {
    const html = generateEmailHtml(template.sections, template.globalStyles);
    const plainText = generatePlainText(template.sections);
    onSave(template, html, plainText);
  };

  const generatePlainText = (sections: Section[]): string => {
    return sections.map(section => {
      return section.blocks.map(block => {
        switch (block.type) {
          case 'heading':
          case 'text':
            return block.content.text || '';
          case 'button':
            return `${block.content.text || 'Click Here'}: ${block.content.url || ''}`;
          case 'divider':
            return '---';
          default:
            return '';
        }
      }).filter(t => t).join('\n\n');
    }).join('\n\n');
  };

  const getDefaultContent = (type: BlockType): any => {
    switch (type) {
      case 'heading':
        return { text: 'Your Heading Here' };
      case 'text':
        return { text: 'Your text content goes here...' };
      case 'image':
        return { url: 'https://via.placeholder.com/600x300', alt: 'Image' };
      case 'button':
        return { text: 'Click Here', url: '#' };
      case 'divider':
        return { thickness: 1, style: 'solid' };
      case 'spacer':
        return { height: 20 };
      case 'social':
        return { 
          links: [
            { platform: 'Facebook', url: '#' },
            { platform: 'Twitter', url: '#' },
            { platform: 'LinkedIn', url: '#' }
          ]
        };
      case 'video':
        return { url: '#', thumbnail: 'https://via.placeholder.com/600x338' };
      case 'html':
        return { html: '<p>Your custom HTML here</p>' };
      default:
        return {};
    }
  };

  const getDefaultStyle = (type: BlockType): any => {
    switch (type) {
      case 'heading':
        return { fontSize: '24px', fontWeight: '600', color: '#18181b', textAlign: 'left' };
      case 'text':
        return { fontSize: '16px', color: '#3f3f46', textAlign: 'left' };
      case 'button':
        return { 
          backgroundColor: '#1a5a96', 
          color: '#ffffff', 
          borderRadius: '6px',
          textAlign: 'center'
        };
      case 'divider':
        return { color: '#e4e4e7' };
      default:
        return {};
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top Toolbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold text-gray-900">Email Builder</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={undo}
              disabled={historyIndex === 0}
              className="p-2 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title="Undo"
            >
              <Undo className="w-4 h-4" />
            </button>
            <button
              onClick={redo}
              disabled={historyIndex === history.length - 1}
              className="p-2 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
              title="Redo"
            >
              <Redo className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 transition-colors ${
              showSettings ? 'bg-va-blue text-white' : 'hover:bg-gray-100'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span className="text-sm">Settings</span>
          </button>
          <button
            onClick={() => setShowHtml(!showHtml)}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 transition-colors ${
              showHtml ? 'bg-va-blue text-white' : 'hover:bg-gray-100'
            }`}
          >
            <Code className="w-4 h-4" />
            <span className="text-sm">HTML</span>
          </button>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`px-3 py-2 rounded-lg flex items-center gap-2 transition-colors ${
              showPreview ? 'bg-va-blue text-white' : 'hover:bg-gray-100'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span className="text-sm">Preview</span>
          </button>
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-va-blue text-white rounded-lg hover:bg-va-blue/90 flex items-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Template
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Blocks & Templates */}
        <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto p-4">
          <ContentBlocks onAddBlock={(type) => addBlock(type)} />
          
          <div className="my-6 border-t border-gray-200"></div>
          
          <SectionTemplates onAddSection={addSection} />

          {showSettings && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="text-sm font-semibold text-gray-700 mb-3">Global Settings</div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Background Color</label>
                  <input
                    type="color"
                    value={template.globalStyles.backgroundColor}
                    onChange={(e) => updateTemplate({
                      ...template,
                      globalStyles: { ...template.globalStyles, backgroundColor: e.target.value }
                    })}
                    className="w-full h-8 border border-gray-300 rounded cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Content Width</label>
                  <input
                    type="text"
                    value={template.globalStyles.contentWidth}
                    onChange={(e) => updateTemplate({
                      ...template,
                      globalStyles: { ...template.globalStyles, contentWidth: e.target.value }
                    })}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Font Family</label>
                  <select
                    value={template.globalStyles.fontFamily}
                    onChange={(e) => updateTemplate({
                      ...template,
                      globalStyles: { ...template.globalStyles, fontFamily: e.target.value }
                    })}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                  >
                    <option value="Arial, sans-serif">Arial</option>
                    <option value="'Times New Roman', serif">Times New Roman</option>
                    <option value="Georgia, serif">Georgia</option>
                    <option value="'Courier New', monospace">Courier New</option>
                    <option value="Helvetica, sans-serif">Helvetica</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center - Canvas */}
        <div className="flex-1 overflow-y-auto p-8">
          {showHtml ? (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Generated HTML</h3>
                <button
                  onClick={() => {
                    const html = generateEmailHtml(template.sections, template.globalStyles);
                    navigator.clipboard.writeText(html);
                    alert('HTML copied to clipboard!');
                  }}
                  className="px-3 py-1 bg-va-blue text-white rounded text-sm hover:bg-va-blue/90"
                >
                  Copy HTML
                </button>
              </div>
              <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-xs font-mono">
                {generateEmailHtml(template.sections, template.globalStyles)}
              </pre>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              <button
                onClick={() => addSection({ columns: 1, style: {} })}
                className="w-full mb-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-va-blue hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 text-gray-600 hover:text-va-blue"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Add Section</span>
              </button>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={template.sections.map(s => s.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {template.sections.map((section) => (
                    <SortableSection
                      key={section.id}
                      section={section}
                      onDelete={deleteSection}
                      onSelectBlock={setSelectedBlockId}
                      selectedBlockId={selectedBlockId}
                      onEditBlock={(sectionId: string, blockId: string) => {
                        const foundSection = template.sections.find(s => s.id === sectionId);
                        const block = foundSection?.blocks.find(b => b.id === blockId);
                        if (foundSection && block) {
                          setEditingBlock({ sectionId, block });
                        }
                      }}
                      onDeleteBlock={deleteBlock}
                      onDuplicateBlock={duplicateBlock}
                    />
                  ))}
                </SortableContext>
              </DndContext>

              {template.sections.length === 0 && (
                <div className="text-center py-20 text-gray-400">
                  <p className="text-lg mb-2">Start building your email</p>
                  <p className="text-sm">Add a section above or drag blocks from the sidebar</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar - Preview */}
        {showPreview && (
          <div className="w-[500px] bg-white border-l border-gray-200">
            <PreviewPanel 
              sections={template.sections}
              globalStyles={template.globalStyles}
            />
          </div>
        )}
      </div>

      {/* Block Editor Modal */}
      {editingBlock && (
        <BlockEditor
          block={editingBlock.block}
          onUpdate={(updatedBlock) => {
            updateBlock(editingBlock.sectionId, updatedBlock);
            setEditingBlock(null);
          }}
          onClose={() => setEditingBlock(null)}
        />
      )}
    </div>
  );
}
