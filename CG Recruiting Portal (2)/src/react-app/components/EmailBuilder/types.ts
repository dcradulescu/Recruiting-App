// Email builder type definitions

export type BlockType = 
  | 'text'
  | 'heading'
  | 'image'
  | 'button'
  | 'divider'
  | 'spacer'
  | 'columns'
  | 'social'
  | 'video'
  | 'html';

export interface BlockStyle {
  backgroundColor?: string;
  padding?: string;
  margin?: string;
  borderRadius?: string;
  border?: string;
  textAlign?: 'left' | 'center' | 'right';
  fontSize?: string;
  fontWeight?: string;
  color?: string;
  lineHeight?: string;
}

export interface Block {
  id: string;
  type: BlockType;
  content: any;
  style: BlockStyle;
  settings?: Record<string, any>;
}

export interface Section {
  id: string;
  blocks: Block[];
  columns: number;
  style: BlockStyle;
}

export interface EmailTemplate {
  sections: Section[];
  globalStyles: {
    backgroundColor: string;
    contentWidth: string;
    fontFamily: string;
  };
}
