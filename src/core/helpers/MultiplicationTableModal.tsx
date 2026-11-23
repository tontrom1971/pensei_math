import React, { useState } from 'react';
import { X, Calculator } from 'lucide-react';
import { soundEffects } from '../audio/SoundEffects';

interface MultiplicationTableModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MultiplicationTableModal: React.FC<MultiplicationTableModalProps> = ({
  isOpen,
  onClose
}) => {
  const [selectedRow, setSelectedRow] = useState<number | null>(7);
  const [selectedCol, setSelectedCol] = useState<number | null>(8);

  if (!isOpen) return null;

  const numbers = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  const handleCellClick = (r: number, c: number) => {
    soundEffects.playKeyClick();
    setSelectedRow(r);
    setSelectedCol(c);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-900/50 backdrop-blur-sm animate-pop">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-4 sm:p-5 flex flex-col border border-slate-100 max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">ตารางสูตรคูณ (แม่ 2 - 12)</h3>
              <p className="text-[11px] text-slate-500">แตะที่ตัวเลขเพื่อดูผลคูณ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Product Banner */}
        {selectedRow !== null && selectedCol !== null && (
          <div className="my-3 py-2 px-3 bg-gradient-to-r from-sky-50 to-indigo-50 border border-sky-200 rounded-2xl flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">ผลลัพธ์:</span>
            <span className="text-base font-bold font-mono text-sky-700">
              {selectedRow} × {selectedCol} = <span className="text-lg text-indigo-700 underline decoration-sky-400">{selectedRow * selectedCol}</span>
            </span>
          </div>
        )}

        {/* The Matrix Grid */}
        <div className="overflow-auto flex-1 py-1">
          <table className="w-full text-center border-collapse text-xs select-none">
            <thead>
              <tr>
                <th className="p-1 bg-slate-100 text-slate-500 font-bold rounded-tl-lg">×</th>
                {numbers.map((c) => (
                  <th
                    key={`th_${c}`}
                    className={`p-1 font-bold ${
                      selectedCol === c ? 'bg-sky-200 text-sky-900' : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {numbers.map((r) => (
                <tr key={`tr_${r}`}>
                  <th
                    className={`p-1 font-bold ${
                      selectedRow === r ? 'bg-sky-200 text-sky-900' : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    {r}
                  </th>
                  {numbers.map((c) => {
                    const isSelected = selectedRow === r && selectedCol === c;
                    const isHighlighted = selectedRow === r || selectedCol === c;
                    return (
                      <td
                        key={`cell_${r}_${c}`}
                        onClick={() => handleCellClick(r, c)}
                        className={`p-1 font-mono font-medium border border-slate-100 cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-sky-600 text-white font-bold ring-2 ring-sky-400 ring-offset-1 rounded-md scale-105 z-10'
                            : isHighlighted
                            ? 'bg-sky-50 text-sky-800 font-semibold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {r * c}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="mt-3 pt-2 border-t border-slate-100 text-center">
          <button
            onClick={onClose}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
