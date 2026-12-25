import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { AppId, WindowState } from '../types/desktop';

interface DesktopWindowProps {
  win: WindowState;
  isFocused: boolean;
  isMobile: boolean;
  onFocus: (id: AppId) => void;
  onClose: (id: AppId) => void;
  onMinimize: (id: AppId) => void;
  onToggleMaximize: (id: AppId) => void;
  onMove: (id: AppId, x: number, y: number) => void;
  onResize: (id: AppId, width: number, height: number) => void;
  children: React.ReactNode;
}

export const DesktopWindow: React.FC<DesktopWindowProps> = ({
  win,
  isFocused,
  isMobile,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  onResize,
  children,
}) => {
  const dragState = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const resizeState = useRef<{
    startX: number;
    startY: number;
    originW: number;
    originH: number;
  } | null>(null);

  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (dragState.current) {
        const dx = e.clientX - dragState.current.startX;
        const dy = e.clientY - dragState.current.startY;
        const maxX = Math.max(0, window.innerWidth - 140);
        const maxY = Math.max(40, window.innerHeight - 108);
        const nextX = Math.min(maxX, Math.max(-win.width + 140, dragState.current.originX + dx));
        const nextY = Math.min(maxY, Math.max(40, dragState.current.originY + dy));
        onMove(win.id, nextX, nextY);
      } else if (resizeState.current) {
        const dx = e.clientX - resizeState.current.startX;
        const dy = e.clientY - resizeState.current.startY;
        const maxW = Math.max(win.minWidth, window.innerWidth - win.x - 16);
        const maxH = Math.max(win.minHeight, window.innerHeight - win.y - 72);
        const nextW = Math.min(maxW, Math.max(win.minWidth, resizeState.current.originW + dx));
        const nextH = Math.min(maxH, Math.max(win.minHeight, resizeState.current.originH + dy));
        onResize(win.id, nextW, nextH);
      }
    };

    const handlePointerUp = () => {
      dragState.current = null;
      resizeState.current = null;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onMove, onResize, win.id, win.minHeight, win.minWidth, win.width, win.x, win.y]);

  if (!win.isOpen || win.isMinimized) {
    return null;
  }

  const handleTitleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || win.isMaximized) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus(win.id);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: win.x,
      originY: win.y,
    };
    setIsDragging(true);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || win.isMaximized) return;
    e.stopPropagation();
    onFocus(win.id);
    resizeState.current = {
      startX: e.clientX,
      startY: e.clientY,
      originW: win.width,
      originH: win.height,
    };
  };

  const frameStyle: React.CSSProperties =
    isMobile || win.isMaximized
      ? {
          top: 40,
          left: isMobile ? 0 : 10,
          right: isMobile ? 0 : 10,
          bottom: 72,
          zIndex: win.zIndex,
        }
      : {
          top: win.y,
          left: win.x,
          width: win.width,
          height: win.height,
          zIndex: win.zIndex,
        };

  return (
    <section
      role="dialog"
      aria-label={win.title}
      style={frameStyle}
      onMouseDown={() => onFocus(win.id)}
      className={`animate-window-appear fixed flex flex-col overflow-hidden border transition-shadow duration-150 ${
        isMobile ? 'rounded-none border-x-0 border-b-0' : 'rounded-xl'
      } ${
        isFocused
          ? 'border-slate-300/90 bg-white/95 shadow-[0_24px_64px_-20px_rgba(15,23,42,0.28)] dark:border-slate-700/90 dark:bg-[#13161e]/95 dark:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.75)]'
          : 'border-slate-200/80 bg-white/88 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.18)] dark:border-slate-800/80 dark:bg-[#11141b]/90 dark:shadow-[0_16px_42px_-18px_rgba(0,0,0,0.55)]'
      } backdrop-blur-xl ${win.id === 'resume' ? 'print-resume' : ''}`}
    >
      {/* Window Title Bar */}
      <div
        onPointerDown={handleTitleBarPointerDown}
        onDoubleClick={() => !isMobile && onToggleMaximize(win.id)}
        className={`no-print flex h-10 shrink-0 select-none items-center justify-between border-b border-slate-200/80 px-3.5 dark:border-slate-800/90 ${
          !isMobile && !win.isMaximized ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        } ${
          isFocused
            ? 'bg-slate-50/90 dark:bg-[#171b24]/90'
            : 'bg-slate-50/50 dark:bg-[#12161e]/60'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2 text-[12px]">
          <span
            className={`truncate font-semibold ${
              isFocused
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {win.title}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            ·
          </span>
          <span className="truncate font-mono text-[11px] text-slate-400 dark:text-slate-500">
            {win.subtitle}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {!isMobile && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onMinimize(win.id);
                }}
                aria-label={`Minimize ${win.title}`}
                className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMaximize(win.id);
                }}
                aria-label={win.isMaximized ? `Restore ${win.title}` : `Maximize ${win.title}`}
                className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                {win.isMaximized ? (
                  <Minimize2 className="h-3 w-3" />
                ) : (
                  <Maximize2 className="h-3 w-3" />
                )}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose(win.id);
            }}
            aria-label={`Close ${win.title}`}
            className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-900 hover:text-white dark:text-slate-400 dark:hover:bg-slate-100 dark:hover:text-slate-900"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="desktop-scroll min-h-0 flex-1 overflow-y-auto">{children}</div>

      {/* Bottom-right resize handle */}
      {!isMobile && !win.isMaximized && (
        <div
          onPointerDown={handleResizePointerDown}
          aria-hidden="true"
          className="no-print absolute bottom-0 right-0 h-4 w-4 cursor-nwse-resize"
        />
      )}
    </section>
  );
};
