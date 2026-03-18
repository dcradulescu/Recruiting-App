import { z } from "zod";

/**
 * Position on PDF page
 */
export interface FieldPosition {
  x: number; // pixels from left
  y: number; // pixels from top
  width: number;
  height: number;
  page: number; // 0-indexed
}

/**
 * Field mapping configuration
 */
export interface FieldMapping {
  id: string;
  fieldKey: string; // e.g., "firstName", "skills.0", "address.city"
  position: FieldPosition;
  fontSize: number;
  fontColor: string;
  fontFamily: string;
  alignment: 'left' | 'center' | 'right';
  maxLength?: number;
  isCheckbox?: boolean;
  isMultiline?: boolean;
}

/**
 * Page dimensions
 */
export interface PageDimensions {
  width: number;
  height: number;
}



/**
 * Template create/update request
 */
export const PDFTemplateSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  description: z.string().optional().nullable(),
  templateType: z.string().min(1, "Template type is required"),
  backgroundPdfKey: z.string().min(1, "Background PDF is required"),
  fieldMappings: z.array(z.object({
    id: z.string(),
    fieldKey: z.string(),
    position: z.object({
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number(),
      page: z.number()
    }),
    fontSize: z.number().default(12),
    fontColor: z.string().default("#000000"),
    fontFamily: z.string().default("Helvetica"),
    alignment: z.enum(['left', 'center', 'right']).default('left'),
    maxLength: z.number().optional(),
    isCheckbox: z.boolean().optional(),
    isMultiline: z.boolean().optional()
  })),
  pageDimensions: z.object({
    width: z.number(),
    height: z.number()
  }),
  isActive: z.boolean().default(true)
});
