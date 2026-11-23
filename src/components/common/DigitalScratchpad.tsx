import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useI18n } from '../../core/i18n/useI18n';
import { soundEffects } from '../../core/audio/SoundEffects';
import { Edit3, Eraser, Trash2, X, Maximize2, Minimize2 } from 'lucide-react';

interface DigitalScratchpadProps {
  isOpen: boolean;
  onClose: () => void;
  problemText?: string;
  problemSubtext?: string;
}

export const DigitalScratchpad: React.FC<DigitalScratchpadProps> = ({
  isOpen,
  onClose,
  problemText,
  problemSubtext
}) => {
  const { lang } = useI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [penColor, setPenColor] = useState<string>('#1E3A8A'); // Navy ink
  const [isExpanded, setIsExpanded] = useState(false);

  // Resize canvas preserving existing drawings across scale and expansion
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const targetWidth = Math.round(rect.width * dpr);
    const targetHeight = Math.round(rect.height * dpr);

    // Save existing canvas contents to offscreen buffer before dimension reset
    if (canvas.width > 0 && canvas.height > 0) {
      if (!offscreenCanvasRef.current) {
        offscreenCanvasRef.current = document.createElement('canvas');
      }
      const offscreen = offscreenCanvasRef.current;
      const copyW = Math.max(offscreen.width, canvas.width);
      const copyH = Math.max(offscreen.height, canvas.height);

      if (offscreen.width !== copyW || offscreen.height !== copyH) {
        const tempBuffer = document.createElement('canvas');
        tempBuffer.width = offscreen.width;
        tempBuffer.height = offscreen.height;
        const tempCtx = tempBuffer.getContext('2d');
        if (tempCtx && offscreen.width > 0 && offscreen.height > 0) {
          tempCtx.drawImage(offscreen, 0, 0);
        }
        offscreen.width = copyW;
        offscreen.height = copyH;
        const offCtx = offscreen.getContext('2d');
        if (offCtx && tempBuffer.width > 0 && tempBuffer.height > 0) {
          offCtx.drawImage(tempBuffer, 0, 0);
        }
      }

      const offCtx = offscreen.getContext('2d');
      if (offCtx) {
        offCtx.drawImage(canvas, 0, 0);
      }
    }

    // If dimensions already match target, avoid unnecessary context resets
    if (canvas.width === targetWidth && canvas.height === targetHeight) {
      return;
    }

    // Set new backing store dimensions
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high-DPI scaling
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Restore strokes from offscreen buffer at 1:1 scale
    const offscreen = offscreenCanvasRef.current;
    if (offscreen && offscreen.width > 0 && offscreen.height > 0) {
      ctx.drawImage(offscreen, 0, 0, offscreen.width / dpr, offscreen.height / dpr);
    }
  }, []);

  // Sync canvas size on open, resize, or expand
  useEffect(() => {
    if (!isOpen) return;

    const container = containerRef.current;
    const modal = modalRef.current;
    if (!container) return;

    let rafId: number | null = null;
    const handleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        resizeCanvas();
      });
    };

    // Use ResizeObserver for instant container layout tracking
    const ro = new ResizeObserver(() => {
      handleResize();
    });
    ro.observe(container);

    // Initial resize trigger
    handleResize();

    // Listen to modal transition end to guarantee final pixel alignment
    const handleTransitionEnd = (e: TransitionEvent) => {
      if (e.target === modal) {
        handleResize();
      }
    };
    modal?.addEventListener('transitionend', handleTransitionEnd);
    window.addEventListener('resize', handleResize);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      modal?.removeEventListener('transitionend', handleTransitionEnd);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen, isExpanded, resizeCanvas]);

  // Precise pointer coordinate translation accounting for DPR and CSS rendering size
  const getCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };

    const dpr = window.devicePixelRatio || 1;
    // Scale factor converts CSS client offset to logical canvas coordinates (scaled by DPR)
    const scaleX = (canvas.width / rect.width) / dpr;
    const scaleY = (canvas.height / rect.height) / dpr;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const { x, y } = getCoordinates(e);

    ctx.beginPath();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 26;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = penColor;
      ctx.lineWidth = 3.5;
    }

    ctx.moveTo(x, y);
    // Draw initial point so single tap/click creates a dot
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {}

      // Keep offscreen buffer fresh after stroke completes
      if (canvas.width > 0 && canvas.height > 0) {
        if (!offscreenCanvasRef.current) {
          offscreenCanvasRef.current = document.createElement('canvas');
        }
        const offscreen = offscreenCanvasRef.current;
        if (offscreen.width < canvas.width || offscreen.height < canvas.height) {
          offscreen.width = Math.max(offscreen.width, canvas.width);
          offscreen.height = Math.max(offscreen.height, canvas.height);
        }
        const offCtx = offscreen.getContext('2d');
        if (offCtx) {
          offCtx.drawImage(canvas, 0, 0);
        }
      }
    }
  };

  const clearCanvas = () => {
    soundEffects.playClick();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    if (offscreenCanvasRef.current) {
      const offCtx = offscreenCanvasRef.current.getContext('2d');
      if (offCtx) {
        offCtx.clearRect(0, 0, offscreenCanvasRef.current.width, offscreenCanvasRef.current.height);
      }
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-sm transition-all duration-200 ${
        isOpen ? 'opacity-100 pointer-events-auto visible' : 'opacity-0 pointer-events-none invisible'
      }`}
    >
      <div
        ref={modalRef}
        className={`bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden transition-all duration-300 w-full ${
          isExpanded ? 'max-w-3xl h-[85vh]' : 'max-w-lg h-[65vh] sm:h-[530px]'
        }`}
      >
        {/* Header Toolbar */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100 select-none">
          <div className="flex items-center gap-2">
            <span className="text-xl">📝</span>
            <div>
              <h3 className="text-sm font-bold text-amber-950">
                {lang === 'th' ? 'กระดาษทดดิจิทัล' : 'Digital Scratchpad'}
              </h3>
              <p className="text-[11px] text-amber-800/80">
                {lang === 'th' ? 'ทดเลข ขีดเขียนด้วยนิ้วหรือปากกาได้อิสระ' : 'Freehand scratch canvas for calculations'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white/80 rounded-xl transition-colors cursor-pointer"
              title={isExpanded ? (lang === 'th' ? 'ย่อขนาด' : 'Restore size') : (lang === 'th' ? 'ขยายเต็ม' : 'Maximize')}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white/80 rounded-xl transition-colors cursor-pointer"
              title={lang === 'th' ? 'ปิดกระดาษทด' : 'Close scratchpad'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic Problem Display Banner at Top of Modal */}
        {problemText && (
          <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-amber-100/90 via-orange-50/90 to-amber-100/70 border-b border-amber-200 shadow-2xs select-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider bg-amber-600 text-white rounded-md shadow-2xs shrink-0">
                {lang === 'th' ? 'โจทย์' : 'Problem'}
              </span>
              <div className="flex items-center text-base sm:text-xl font-black text-slate-800 font-mono tracking-wide truncate">
                {problemText.split(/([+\-−×*÷/=])/).map((tok, i) => {
                  const trimmed = tok.trim();
                  if (['+', '−', '-', '×', '*', '÷', '/'].includes(trimmed)) {
                    let op = trimmed;
                    if (op === '*') op = '×';
                    if (op === '-') op = '−';
                    if (op === '/') op = '÷';
                    return (
                      <span key={`op_${i}`} className="text-xl sm:text-2xl font-black text-amber-700 font-sans mx-1.5 leading-none drop-shadow-2xs">
                        {op}
                      </span>
                    );
                  }
                  if (trimmed === '=') {
                    return (
                      <span key={`eq_${i}`} className="text-base sm:text-xl font-bold text-slate-400 font-sans mx-1">
                        =
                      </span>
                    );
                  }
                  return <span key={`tok_${i}`}>{tok}</span>;
                })}
              </div>
            </div>
            {problemSubtext && (
              <span className="text-xs font-semibold text-amber-900/70 hidden sm:inline-block shrink-0 ml-3">
                {problemSubtext}
              </span>
            )}
          </div>
        )}

        {/* Action Controls Bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-amber-50/40 border-b border-amber-100/60 select-none">
          <div className="flex items-center gap-2">
            {/* Pen Button */}
            <button
              onClick={() => {
                soundEffects.playClick();
                setTool('pen');
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                tool === 'pen'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{lang === 'th' ? 'ปากกา' : 'Pen'}</span>
            </button>

            {/* Eraser Button */}
            <button
              onClick={() => {
                soundEffects.playClick();
                setTool('eraser');
              }}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                tool === 'eraser'
                  ? 'bg-rose-600 text-white shadow-sm shadow-rose-200'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>{lang === 'th' ? 'ยางลบ' : 'Eraser'}</span>
            </button>

            {/* Color Swatches */}
            {tool === 'pen' && (
              <div className="flex items-center gap-1.5 ml-2 pl-2 border-l border-amber-200">
                {[
                  { color: '#1E3A8A', label: lang === 'th' ? 'น้ำเงิน' : 'Blue' },
                  { color: '#DC2626', label: lang === 'th' ? 'แดง' : 'Red' },
                  { color: '#059669', label: lang === 'th' ? 'เขียว' : 'Green' },
                  { color: '#1F2937', label: lang === 'th' ? 'ดำ' : 'Black' }
                ].map((c) => (
                  <button
                    key={c.color}
                    onClick={() => setPenColor(c.color)}
                    style={{ backgroundColor: c.color }}
                    className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                      penColor === c.color ? 'scale-125 ring-2 ring-offset-1 ring-blue-500' : 'hover:scale-110'
                    }`}
                    title={c.label}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Clear Canvas */}
          <button
            onClick={clearCanvas}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-xl transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{lang === 'th' ? 'ล้างทั้งหมด' : 'Clear'}</span>
          </button>
        </div>

        {/* Canvas Area with Notebook Grid Pattern */}
        <div
          ref={containerRef}
          className="flex-1 relative bg-[#FDFAF5] cursor-crosshair touch-none overflow-hidden select-none"
        >
          {/* Subtle graph grid background for math calculation */}
          <div
            className="absolute inset-0 pointer-events-none opacity-25"
            style={{
              backgroundImage: 'radial-gradient(#94A3B8 1px, transparent 1px)',
              backgroundSize: '24px 24px'
            }}
          />
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        </div>

        {/* Bottom Help Footer */}
        <div className="px-4 py-2 bg-white border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 select-none">
          <span>
            {lang === 'th'
              ? '💡 สามารถเปิด/ปิดกระดาษทดได้ตลอดเวลาขณะทำโจทย์'
              : '💡 Scratchpad persists while working'}
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer"
          >
            {lang === 'th' ? 'เสร็จสิ้น ➔' : 'Done ➔'}
          </button>
        </div>
      </div>
    </div>
  );
};
