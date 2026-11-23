import React from 'react';
import { Delete, CornerDownLeft } from 'lucide-react';
import { soundEffects } from '../audio/SoundEffects';

export interface KeypadKey {
  key: string;
  label: string;
  color?: string;
}

interface UniversalKeypadProps {
  onKeyPress: (key: string) => void;
  onBackspace?: () => void;
  onSubmit?: () => void;
  extraKeys?: KeypadKey[];
  accessoryKeys?: KeypadKey[];
  disabled?: boolean;
}

export const UniversalKeypad: React.FC<UniversalKeypadProps> = ({
  onKeyPress,
  onBackspace,
  onSubmit,
  extraKeys = [],
  accessoryKeys = [],
  disabled = false
}) => {
  const handleKey = (key: string) => {
    if (disabled) return;
    soundEffects.playKeyClick();
    onKeyPress(key);
  };

  const handleBackspace = () => {
    if (disabled) return;
    soundEffects.playKeyClick();
    onBackspace?.();
  };

  const digits = ['7', '8', '9', '4', '5', '6', '1', '2', '3'];

  return (
    <div className="w-full max-w-md mx-auto p-3 bg-white/95 backdrop-blur-md border-t md:border border-slate-200 md:rounded-3xl shadow-xl">
      {/* Optional Accessory Keys Bar (e.g. Fractions '/', Space for mixed numbers, Decimals '.') */}
      {accessoryKeys.length > 0 && (
        <div className="flex items-center gap-2 mb-2">
          {accessoryKeys.map((accKey) => (
            <button
              key={accKey.key}
              onClick={() => handleKey(accKey.key)}
              disabled={disabled}
              className={`flex-1 h-11 flex items-center justify-center font-bold text-base rounded-xl border active:scale-95 transition-all select-none touch-manipulation disabled:opacity-50 shadow-sm ${
                accKey.color || 'text-amber-800 bg-amber-50 hover:bg-amber-100 border-amber-200'
              }`}
            >
              {accKey.label}
            </button>
          ))}
        </div>
      )}

      {/* Main 3x4 Digits Grid */}
      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
        {digits.map((digit) => (
          <button
            key={digit}
            onClick={() => handleKey(digit)}
            disabled={disabled}
            className="h-13 sm:h-14 flex items-center justify-center text-2xl font-bold text-slate-800 bg-slate-50 hover:bg-sky-50 active:scale-95 active:bg-sky-100 rounded-2xl border border-slate-200/80 shadow-sm transition-all select-none touch-manipulation disabled:opacity-50"
          >
            {digit}
          </button>
        ))}

        {/* Bottom Row: Extra Key, 0, Backspace */}
        {extraKeys.length > 0 ? (
          <button
            onClick={() => handleKey(extraKeys[0].key)}
            disabled={disabled}
            className={`h-13 sm:h-14 flex items-center justify-center text-xl font-bold rounded-2xl border active:scale-95 transition-all select-none touch-manipulation disabled:opacity-50 ${
              extraKeys[0].color || 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100'
            }`}
          >
            {extraKeys[0].label}
          </button>
        ) : (
          <div className="h-13 sm:h-14 flex items-center justify-center text-slate-300 font-bold">
            •
          </div>
        )}

        <button
          onClick={() => handleKey('0')}
          disabled={disabled}
          className="h-13 sm:h-14 flex items-center justify-center text-2xl font-bold text-slate-800 bg-slate-50 hover:bg-sky-50 active:scale-95 active:bg-sky-100 rounded-2xl border border-slate-200/80 shadow-sm transition-all select-none touch-manipulation disabled:opacity-50"
        >
          0
        </button>

        <button
          onClick={handleBackspace}
          disabled={disabled}
          className="h-13 sm:h-14 flex items-center justify-center text-rose-600 bg-rose-50 hover:bg-rose-100 active:scale-95 rounded-2xl border border-rose-200 shadow-sm transition-all select-none touch-manipulation disabled:opacity-50"
          aria-label="ลบตัวเลข"
        >
          <Delete className="w-6 h-6" />
        </button>
      </div>

      {onSubmit && (
        <button
          onClick={onSubmit}
          disabled={disabled}
          className="mt-2.5 w-full h-12 flex items-center justify-center gap-2 text-white font-medium bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 active:scale-[0.98] rounded-xl shadow-md transition-all select-none"
        >
          <CornerDownLeft className="w-5 h-5" />
          <span>ตรวจสอบคำตอบ</span>
        </button>
      )}
    </div>
  );
};
