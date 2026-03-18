import { useState, useEffect } from "react";
import type { FieldMapping } from "@/shared/pdf-types";

interface FieldPropertiesPanelProps {
  field: FieldMapping | null;
  onUpdate: (field: FieldMapping) => void;
}

export default function FieldPropertiesPanel({ field, onUpdate }: FieldPropertiesPanelProps) {
  const [localField, setLocalField] = useState<FieldMapping | null>(field);

  useEffect(() => {
    setLocalField(field);
  }, [field]);

  if (!localField) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="text-center py-12">
          <p className="text-slate-500 text-sm">Select a field to edit its properties</p>
        </div>
      </div>
    );
  }

  const handleChange = (updates: Partial<FieldMapping>) => {
    const updated = { ...localField, ...updates };
    setLocalField(updated);
    onUpdate(updated);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
      <h3 className="text-lg font-bold text-slate-900 mb-4">Field Properties</h3>
      
      <div className="space-y-4">
        {/* Field Key */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Field Key
          </label>
          <input
            type="text"
            value={localField.fieldKey}
            onChange={(e) => handleChange({ fieldKey: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-sm"
          />
        </div>

        {/* Position */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">X Position</label>
            <input
              type="number"
              value={localField.position.x}
              onChange={(e) => handleChange({
                position: { ...localField.position, x: Number(e.target.value) }
              })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Y Position</label>
            <input
              type="number"
              value={localField.position.y}
              onChange={(e) => handleChange({
                position: { ...localField.position, y: Number(e.target.value) }
              })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 text-sm"
            />
          </div>
        </div>

        {/* Size */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Width</label>
            <input
              type="number"
              value={localField.position.width}
              onChange={(e) => handleChange({
                position: { ...localField.position, width: Number(e.target.value) }
              })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Height</label>
            <input
              type="number"
              value={localField.position.height}
              onChange={(e) => handleChange({
                position: { ...localField.position, height: Number(e.target.value) }
              })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 text-sm"
            />
          </div>
        </div>

        {/* Font Size */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Font Size
          </label>
          <input
            type="number"
            value={localField.fontSize}
            onChange={(e) => handleChange({ fontSize: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 text-sm"
          />
        </div>

        {/* Font Color */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Font Color
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={localField.fontColor}
              onChange={(e) => handleChange({ fontColor: e.target.value })}
              className="w-12 h-10 rounded-lg border border-slate-300 cursor-pointer"
            />
            <input
              type="text"
              value={localField.fontColor}
              onChange={(e) => handleChange({ fontColor: e.target.value })}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 text-sm font-mono"
            />
          </div>
        </div>

        {/* Alignment */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Text Alignment
          </label>
          <select
            value={localField.alignment}
            onChange={(e) => handleChange({ alignment: e.target.value as any })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 text-sm"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
        </div>

        {/* Checkbox toggle */}
        <div className="flex items-center justify-between py-2 px-3 bg-slate-50 rounded-lg">
          <span className="text-sm font-semibold text-slate-700">Is Checkbox</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={localField.isCheckbox || false}
              onChange={(e) => handleChange({ isCheckbox: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>

        {/* Max Length */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Max Length (optional)
          </label>
          <input
            type="number"
            value={localField.maxLength || ""}
            onChange={(e) => handleChange({ maxLength: e.target.value ? Number(e.target.value) : undefined })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 text-sm"
            placeholder="No limit"
          />
        </div>
      </div>
    </div>
  );
}
