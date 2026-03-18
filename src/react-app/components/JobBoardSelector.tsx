import { useState, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';

interface JobBoard {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
}

interface JobBoardSelectorProps {
  selectedBoardIds: number[];
  onSelectionChange: (boardIds: number[]) => void;
}

export default function JobBoardSelector({ selectedBoardIds, onSelectionChange }: JobBoardSelectorProps) {
  const [boards, setBoards] = useState<JobBoard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBoards();
  }, []);

  const fetchBoards = async () => {
    try {
      const response = await fetch('/api/job-boards');
      const data = await response.json();
      
      if (data.boards) {
        setBoards(data.boards.filter((b: JobBoard) => b.isActive));
      }
    } catch (error) {
      console.error('Error fetching job boards:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleBoard = (boardId: number) => {
    if (selectedBoardIds.includes(boardId)) {
      onSelectionChange(selectedBoardIds.filter(id => id !== boardId));
    } else {
      onSelectionChange([...selectedBoardIds, boardId]);
    }
  };

  const selectAll = () => {
    onSelectionChange(boards.map(b => b.id));
  };

  const deselectAll = () => {
    onSelectionChange([]);
  };

  if (loading) {
    return (
      <div className="p-6 bg-slate-50 rounded-lg">
        <div className="text-center text-slate-500">Loading job boards...</div>
      </div>
    );
  }

  if (boards.length === 0) {
    return (
      <div className="p-6 bg-slate-50 rounded-lg border border-slate-200">
        <div className="text-center">
          <Globe className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">No job boards configured</p>
          <p className="text-sm text-slate-500 mt-1">
            Add job boards in the Job Boards module to post jobs
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700">
          Select Job Boards to Post To
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={selectAll}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium"
          >
            Select All
          </button>
          <span className="text-slate-300">•</span>
          <button
            type="button"
            onClick={deselectAll}
            className="text-xs text-slate-600 hover:text-slate-700 font-medium"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {boards.map((board) => {
          const isSelected = selectedBoardIds.includes(board.id);
          
          return (
            <button
              key={board.id}
              type="button"
              onClick={() => toggleBoard(board.id)}
              className={`
                p-4 rounded-lg border-2 transition-all text-left
                ${isSelected 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-slate-200 bg-white hover:border-slate-300'
                }
              `}
            >
              <div className="flex items-start gap-3">
                <div className={`
                  w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5
                  ${isSelected 
                    ? 'border-blue-500 bg-blue-500' 
                    : 'border-slate-300 bg-white'
                  }
                `}>
                  {isSelected && <Check className="w-3 h-3 text-white" />}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-900">{board.name}</div>
                  {board.description && (
                    <div className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {board.description}
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="text-xs text-slate-500">
        {selectedBoardIds.length} board{selectedBoardIds.length !== 1 ? 's' : ''} selected
      </div>
    </div>
  );
}
