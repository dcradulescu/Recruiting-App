import { Block } from "./types";
import { X } from "lucide-react";
import { useState } from "react";

interface BlockEditorProps {
  block: Block;
  onUpdate: (block: Block) => void;
  onClose: () => void;
}

export default function BlockEditor({ block, onUpdate, onClose }: BlockEditorProps) {
  const [editedBlock, setEditedBlock] = useState<Block>(JSON.parse(JSON.stringify(block)));

  const updateContent = (key: string, value: any) => {
    setEditedBlock({
      ...editedBlock,
      content: { ...editedBlock.content, [key]: value }
    });
  };

  const updateStyle = (key: string, value: any) => {
    setEditedBlock({
      ...editedBlock,
      style: { ...editedBlock.style, [key]: value }
    });
  };

  const handleSave = () => {
    onUpdate(editedBlock);
    onClose();
  };

  const renderEditor = () => {
    switch (block.type) {
      case 'heading':
      case 'text':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {block.type === 'heading' ? 'Heading Text' : 'Text Content'}
              </label>
              <textarea
                value={editedBlock.content.text || ''}
                onChange={(e) => updateContent('text', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-va-blue focus:border-transparent"
                rows={block.type === 'heading' ? 2 : 6}
                placeholder={`Enter ${block.type} content...`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Font Size</label>
                <input
                  type="text"
                  value={editedBlock.style.fontSize || (block.type === 'heading' ? '24px' : '16px')}
                  onChange={(e) => updateStyle('fontSize', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="16px"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Font Weight</label>
                <select
                  value={editedBlock.style.fontWeight || 'normal'}
                  onChange={(e) => updateStyle('fontWeight', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="300">Light</option>
                  <option value="normal">Normal</option>
                  <option value="500">Medium</option>
                  <option value="600">Semi-Bold</option>
                  <option value="bold">Bold</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Text Color</label>
                <input
                  type="color"
                  value={editedBlock.style.color || '#18181b'}
                  onChange={(e) => updateStyle('color', e.target.value)}
                  className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Text Align</label>
                <select
                  value={editedBlock.style.textAlign || 'left'}
                  onChange={(e) => updateStyle('textAlign', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>
          </div>
        );

      case 'image':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
              <input
                type="url"
                value={editedBlock.content.url || ''}
                onChange={(e) => updateContent('url', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alt Text</label>
              <input
                type="text"
                value={editedBlock.content.alt || ''}
                onChange={(e) => updateContent('alt', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="Image description"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Link URL (optional)</label>
              <input
                type="url"
                value={editedBlock.content.link || ''}
                onChange={(e) => updateContent('link', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="https://example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Border Radius</label>
              <input
                type="text"
                value={editedBlock.style.borderRadius || '0'}
                onChange={(e) => updateStyle('borderRadius', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="8px"
              />
            </div>
          </div>
        );

      case 'button':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Button Text</label>
              <input
                type="text"
                value={editedBlock.content.text || ''}
                onChange={(e) => updateContent('text', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="Click Here"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Button URL</label>
              <input
                type="url"
                value={editedBlock.content.url || ''}
                onChange={(e) => updateContent('url', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="https://example.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Background Color</label>
                <input
                  type="color"
                  value={editedBlock.style.backgroundColor || '#1a5a96'}
                  onChange={(e) => updateStyle('backgroundColor', e.target.value)}
                  className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Text Color</label>
                <input
                  type="color"
                  value={editedBlock.style.color || '#ffffff'}
                  onChange={(e) => updateStyle('color', e.target.value)}
                  className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Border Radius</label>
                <input
                  type="text"
                  value={editedBlock.style.borderRadius || '6px'}
                  onChange={(e) => updateStyle('borderRadius', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="6px"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Text Align</label>
                <select
                  value={editedBlock.style.textAlign || 'center'}
                  onChange={(e) => updateStyle('textAlign', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>
          </div>
        );

      case 'divider':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Thickness</label>
                <input
                  type="number"
                  value={editedBlock.content.thickness || 1}
                  onChange={(e) => updateContent('thickness', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  min="1"
                  max="10"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Style</label>
                <select
                  value={editedBlock.content.style || 'solid'}
                  onChange={(e) => updateContent('style', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="solid">Solid</option>
                  <option value="dashed">Dashed</option>
                  <option value="dotted">Dotted</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
              <input
                type="color"
                value={editedBlock.style.color || '#e4e4e7'}
                onChange={(e) => updateStyle('color', e.target.value)}
                className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        );

      case 'spacer':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Height (px)</label>
              <input
                type="number"
                value={editedBlock.content.height || 20}
                onChange={(e) => updateContent('height', parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                min="5"
                max="200"
              />
              <input
                type="range"
                value={editedBlock.content.height || 20}
                onChange={(e) => updateContent('height', parseInt(e.target.value))}
                className="w-full mt-2"
                min="5"
                max="200"
              />
            </div>
          </div>
        );

      case 'video':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Video URL</label>
              <input
                type="url"
                value={editedBlock.content.url || ''}
                onChange={(e) => updateContent('url', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail URL</label>
              <input
                type="url"
                value={editedBlock.content.thumbnail || ''}
                onChange={(e) => updateContent('thumbnail', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="https://example.com/thumbnail.jpg"
              />
            </div>
          </div>
        );

      case 'html':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Custom HTML</label>
              <textarea
                value={editedBlock.content.html || ''}
                onChange={(e) => updateContent('html', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                rows={10}
                placeholder="<div>Your custom HTML...</div>"
              />
            </div>
          </div>
        );

      case 'social':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Social Links</label>
              {(editedBlock.content.links || []).map((link: any, idx: number) => (
                <div key={idx} className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="text"
                    value={link.platform}
                    onChange={(e) => {
                      const newLinks = [...editedBlock.content.links];
                      newLinks[idx].platform = e.target.value;
                      updateContent('links', newLinks);
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="Platform"
                  />
                  <input
                    type="url"
                    value={link.url}
                    onChange={(e) => {
                      const newLinks = [...editedBlock.content.links];
                      newLinks[idx].url = e.target.value;
                      updateContent('links', newLinks);
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg"
                    placeholder="URL"
                  />
                </div>
              ))}
              <button
                onClick={() => {
                  const newLinks = [...(editedBlock.content.links || []), { platform: '', url: '' }];
                  updateContent('links', newLinks);
                }}
                className="text-sm text-va-blue hover:text-va-green"
              >
                + Add Link
              </button>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alignment</label>
              <select
                value={editedBlock.style.textAlign || 'center'}
                onChange={(e) => updateStyle('textAlign', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
          </div>
        );

      default:
        return <div>No editor available for this block type</div>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Edit {block.type.charAt(0).toUpperCase() + block.type.slice(1)} Block
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {renderEditor()}

          {/* Common Spacing Options */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Spacing & Background</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Padding</label>
                <input
                  type="text"
                  value={editedBlock.style.padding || '12px'}
                  onChange={(e) => updateStyle('padding', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="12px"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Margin</label>
                <input
                  type="text"
                  value={editedBlock.style.margin || '0'}
                  onChange={(e) => updateStyle('margin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="0"
                />
              </div>
              {block.type !== 'button' && block.type !== 'image' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Background Color</label>
                  <input
                    type="color"
                    value={editedBlock.style.backgroundColor || '#ffffff'}
                    onChange={(e) => updateStyle('backgroundColor', e.target.value)}
                    className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-va-blue text-white rounded-lg hover:bg-va-blue/90 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
