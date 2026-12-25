import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Camera, FileText, Image as ImageIcon, Plus } from 'lucide-react';
import type { AppTheme } from '../data/doxaData';

interface AttachmentMenuProps {
  onSelectFile: (file: File) => void;
  onSelectImage: (file: File) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  theme?: AppTheme;
}

export function AttachmentMenu({
  onSelectFile,
  onSelectImage,
  disabled = false,
  size = 'md',
  theme = 'day',
}: AttachmentMenuProps) {
  const prefersReduced = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const isNight = theme === 'night';

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [open]);

  const btnDim = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  const triggerClass = isNight
    ? open
      ? 'border-[#246BFD]/60 bg-[#246BFD]/20 text-[#93C5FD]'
      : 'border-white/[0.14] bg-[#141414] text-[#F4F4F5] hover:border-[#246BFD]/50 hover:bg-[#246BFD]/15 hover:text-[#93C5FD]'
    : open
      ? 'border-[#246BFD]/50 bg-[#EFF6FF] text-[#246BFD]'
      : 'border-[#0F1115]/[0.1] bg-[#F8FAFC] text-[#334155] hover:border-[#246BFD]/40 hover:bg-[#EFF6FF] hover:text-[#246BFD]';

  const menuClass = isNight
    ? 'border-white/[0.14] bg-[#0A0A0A]/96 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.85)]'
    : 'border-[#0F1115]/[0.09] bg-white/96 shadow-[0_18px_46px_-14px_rgba(15,17,21,0.24)]';

  const itemClass = isNight
    ? 'text-[#F4F4F5] hover:bg-white/[0.08]'
    : 'text-[#0F1115] hover:bg-[#F1F5F9]';

  const iconWrapClass = isNight
    ? 'bg-[#246BFD]/20 text-[#60A5FA]'
    : 'bg-[#EFF6FF] text-[#246BFD]';

  const subTextClass = isNight ? 'text-[#A1A1AA]' : 'text-[#64748B]';

  return (
    <div ref={rootRef} className="relative shrink-0">
      {/* 1. Document picker (PDF, TXT, DOCX) */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.docx,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelectFile(file);
          e.target.value = '';
        }}
      />
      {/* 2. Camera capture */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelectImage(file);
          e.target.value = '';
        }}
      />
      {/* 3. Gallery / image upload */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelectImage(file);
          e.target.value = '';
        }}
      />

      <button
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Add attachment"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex ${btnDim} items-center justify-center rounded-full border transition-all disabled:opacity-45 cursor-pointer ${triggerClass}`}
      >
        <Plus
          className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-45' : ''}`}
          strokeWidth={2.2}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Attachment options"
            initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute bottom-full left-0 z-50 mb-2 min-w-[216px] origin-bottom-left overflow-hidden rounded-[16px] border p-1.5 backdrop-blur-xl ${menuClass}`}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                fileInputRef.current?.click();
              }}
              className={`flex w-full items-center gap-2.5 rounded-[11px] px-3 py-2 text-left text-[13px] font-medium transition-colors cursor-pointer ${itemClass}`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${iconWrapClass}`}>
                <FileText className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
              <span className="flex flex-col leading-tight">
                <span>Upload file</span>
                <span className={`text-[10.5px] font-normal ${subTextClass}`}>PDF, TXT, DOCX</span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                cameraInputRef.current?.click();
              }}
              className={`flex w-full items-center gap-2.5 rounded-[11px] px-3 py-2 text-left text-[13px] font-medium transition-colors cursor-pointer ${itemClass}`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${iconWrapClass}`}>
                <Camera className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
              <span className="flex flex-col leading-tight">
                <span>Click an image</span>
                <span className={`text-[10.5px] font-normal ${subTextClass}`}>Use device camera</span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                imageInputRef.current?.click();
              }}
              className={`flex w-full items-center gap-2.5 rounded-[11px] px-3 py-2 text-left text-[13px] font-medium transition-colors cursor-pointer ${itemClass}`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${iconWrapClass}`}>
                <ImageIcon className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
              <span className="flex flex-col leading-tight">
                <span>Upload an image</span>
                <span className={`text-[10.5px] font-normal ${subTextClass}`}>JPG, PNG, WEBP</span>
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
