// src/react-app/components/PDFCanvas.tsx
import { useState, useRef, useEffect } from "react";
import { Trash2, Settings } from "lucide-react";
import type { FieldMapping } from "@/shared/pdf-types";

interface PDFCanvasProps {
  pdfUrl: string;
  fieldMappings: FieldMapping[];
  onUpdateMapping: (mappings: FieldMapping[]) => void;
  selectedFieldKey?: string;
  selectedFieldType?: string;
}

export default function PDFCanvas({ 
  pdfUrl, 
  fieldMappings, 
  onUpdateMapping,
  selectedFieldKey,
  selectedFieldType 
}: PDFCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);

  // Handle canvas click to add new field
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedFieldKey || !selectedFieldType) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newMapping: FieldMapping = {
      id: `field-${Date.now()}`,
      fieldKey: selectedFieldKey,
      position: { x, y, width: 200, height: 30, page: 0 },
      fontSize: 12,
      fontColor: "#000000",
      fontFamily: "Helvetica",
      alignment: "left",
      isCheckbox: selectedFieldType === "checkbox"
    };

    onUpdateMapping([...fieldMappings, newMapping]);
  };

  // Handle field drag
  const handleFieldMouseDown = (e: React.MouseEvent, field: FieldMapping) => {
    e.stopPropagation();
    setSelectedField(field.id);
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !dragStart || !selectedField) return;

      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;

      const updatedMappings = fieldMappings.map((mapping) => {
        if (mapping.id === selectedField) {
          return {
            ...mapping,
            position: {
              ...mapping.position,
              x: Math.max(0, mapping.position.x + deltaX),
              y: Math.max(0, mapping.position.y + deltaY)
            }
          };
        }
        return mapping;
      });

      onUpdateMapping(updatedMappings);
      setDragStart({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setDragStart(null);
    };

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, dragStart, selectedField, fieldMappings, onUpdateMapping]);

  const handleDeleteField = (fieldId: string) => {
    onUpdateMapping(fieldMappings.filter((m) => m.id !== fieldId));
    setSelectedField(null);
  };

  return (
    <div className="relative">
      <div
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="relative bg-white border-2 border-slate-300 rounded-lg overflow-hidden"
        style={{ 
          cursor: selectedFieldKey ? "crosshair" : "default",
          minHeight: "800px"
        }}
      >
        {/* PDF Background */}
        <iframe
          src={pdfUrl}
          className="w-full h-full pointer-events-none"
          style={{ height: "800px" }}
          title="PDF Preview"
        />

        {/* Field Overlays */}
        <div className="absolute inset-0 pointer-events-none">
          {fieldMappings.map((mapping) => (
            <div
              key={mapping.id}
              className={`absolute pointer-events-auto cursor-move transition-all ${
                selectedField === mapping.id 
                  ? "ring-2 ring-blue-500 bg-blue-100/50" 
                  : "hover:ring-2 hover:ring-blue-400 bg-blue-50/30"
              }`}
              style={{
                left: `${mapping.position.x}px`,
                top: `${mapping.position.y}px`,
                width: `${mapping.position.width}px`,
                height: `${mapping.position.height}px`
              }}
              onMouseDown={(e) => handleFieldMouseDown(e, mapping)}
            >
              <div className="absolute inset-0 flex items-center justify-between px-2 text-xs font-semibold text-blue-900">
                <span className="truncate">{mapping.fieldKey}</span>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedField(mapping.id);
                    }}
                    className="w-5 h-5 bg-white rounded hover:bg-blue-100 flex items-center justify-center"
                  >
                    <Settings className="w-3 h-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteField(mapping.id);
                    }}
                    className="w-5 h-5 bg-white rounded hover:bg-red-100 flex items-center justify-center"
                  >
                    <Trash2 className="w-3 h-3 text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>


      </div>

      {/* Instructions */}
      <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
        <p className="text-sm text-blue-900 font-semibold mb-2">How to use:</p>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>• Select a field from the palette on the left</li>
          <li>• Click on the PDF to place the field</li>
          <li>• Drag fields to reposition them</li>
          <li>• Click the settings icon to adjust field properties</li>
          <li>• Click the trash icon to delete a field</li>
        </ul>
      </div>
    </div>
  );
}
