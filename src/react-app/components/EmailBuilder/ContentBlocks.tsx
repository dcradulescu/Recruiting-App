import { 
  Type, 
  Image, 
  MousePointer, 
  Minus, 
  Space, 
  Columns as ColumnsIcon,
  Share2,
  Video,
  Code
} from "lucide-react";
import { BlockType } from "./types";

interface ContentBlock {
  type: BlockType;
  label: string;
  icon: any;
  description: string;
}

const contentBlocks: ContentBlock[] = [
  {
    type: 'heading',
    label: 'Heading',
    icon: Type,
    description: 'Add a heading or title'
  },
  {
    type: 'text',
    label: 'Text',
    icon: Type,
    description: 'Add a paragraph of text'
  },
  {
    type: 'image',
    label: 'Image',
    icon: Image,
    description: 'Add an image from URL or upload'
  },
  {
    type: 'button',
    label: 'Button',
    icon: MousePointer,
    description: 'Add a call-to-action button'
  },
  {
    type: 'divider',
    label: 'Divider',
    icon: Minus,
    description: 'Add a horizontal line'
  },
  {
    type: 'spacer',
    label: 'Spacer',
    icon: Space,
    description: 'Add vertical spacing'
  },
  {
    type: 'columns',
    label: 'Columns',
    icon: ColumnsIcon,
    description: 'Add a multi-column layout'
  },
  {
    type: 'social',
    label: 'Social Links',
    icon: Share2,
    description: 'Add social media icons'
  },
  {
    type: 'video',
    label: 'Video',
    icon: Video,
    description: 'Embed a video thumbnail with link'
  },
  {
    type: 'html',
    label: 'HTML',
    icon: Code,
    description: 'Add custom HTML code'
  }
];

interface ContentBlocksProps {
  onAddBlock: (type: BlockType) => void;
}

export default function ContentBlocks({ onAddBlock }: ContentBlocksProps) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-semibold text-gray-700 mb-3">Content Blocks</div>
      
      <div className="grid grid-cols-2 gap-2">
        {contentBlocks.map((block) => (
          <button
            key={block.type}
            onClick={() => onAddBlock(block.type)}
            className="p-3 bg-white border border-gray-200 rounded-lg hover:border-va-blue hover:bg-blue-50 transition-all group text-left"
            title={block.description}
          >
            <div className="flex items-center gap-2 mb-1">
              <block.icon className="w-4 h-4 text-gray-600 group-hover:text-va-blue" />
              <span className="text-xs font-medium text-gray-700 group-hover:text-va-blue">
                {block.label}
              </span>
            </div>
            <div className="text-xs text-gray-500 leading-tight">
              {block.description}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
