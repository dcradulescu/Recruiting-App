import { useState, useRef, useEffect } from "react";
import { HelpCircle, X } from "lucide-react";

interface TooltipProps {
  title: string;
  content: string;
  processSteps?: string[];
  videoUrl?: string;
  position?: "top" | "bottom" | "left" | "right";
  size?: "sm" | "md" | "lg";
}

export default function Tooltip({
  title,
  content,
  processSteps,
  videoUrl,
  position = "top",
  size = "md",
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && buttonRef.current && tooltipRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      
      let top = 0;
      let left = 0;

      switch (position) {
        case "top":
          top = buttonRect.top - tooltipRect.height - 10;
          left = buttonRect.left + buttonRect.width / 2 - tooltipRect.width / 2;
          break;
        case "bottom":
          top = buttonRect.bottom + 10;
          left = buttonRect.left + buttonRect.width / 2 - tooltipRect.width / 2;
          break;
        case "left":
          top = buttonRect.top + buttonRect.height / 2 - tooltipRect.height / 2;
          left = buttonRect.left - tooltipRect.width - 10;
          break;
        case "right":
          top = buttonRect.top + buttonRect.height / 2 - tooltipRect.height / 2;
          left = buttonRect.right + 10;
          break;
      }

      // Keep tooltip on screen
      if (left < 10) left = 10;
      if (left + tooltipRect.width > window.innerWidth - 10) {
        left = window.innerWidth - tooltipRect.width - 10;
      }
      if (top < 10) top = 10;
      if (top + tooltipRect.height > window.innerHeight - 10) {
        top = window.innerHeight - tooltipRect.height - 10;
      }

      setTooltipPosition({ top, left });
    }
  }, [isOpen, position]);

  const sizeClasses = {
    sm: "w-64",
    md: "w-96",
    lg: "w-[32rem]",
  };

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center justify-center w-5 h-5 text-gray-400 hover:text-va-blue transition-colors"
        aria-label="Show help"
      >
        <HelpCircle className="w-5 h-5" />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Tooltip */}
          <div
            ref={tooltipRef}
            className={`fixed z-50 ${sizeClasses[size]} bg-white rounded-lg shadow-2xl border border-gray-200`}
            style={{
              top: `${tooltipPosition.top}px`,
              left: `${tooltipPosition.left}px`,
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-va-blue to-va-green">
              <h3 className="font-semibold text-white">{title}</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 rounded p-1 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 max-h-96 overflow-y-auto">
              <p className="text-sm text-gray-700 mb-4">{content}</p>

              {processSteps && processSteps.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">
                    Process Steps:
                  </h4>
                  <ol className="space-y-2">
                    {processSteps.map((step, index) => (
                      <li key={index} className="flex gap-3 text-sm text-gray-700">
                        <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 bg-va-blue text-white rounded-full text-xs font-semibold">
                          {index + 1}
                        </span>
                        <span className="flex-1">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {videoUrl && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">
                    Video Tutorial:
                  </h4>
                  <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                    <iframe
                      src={videoUrl}
                      className="w-full h-full"
                      allowFullScreen
                      title="Tutorial video"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 text-xs text-gray-600">
              Need more help? Contact{" "}
              <a href="mailto:support@scvisitingangels.com" className="text-va-blue hover:underline">
                support@scvisitingangels.com
              </a>
            </div>
          </div>
        </>
      )}
    </>
  );
}
