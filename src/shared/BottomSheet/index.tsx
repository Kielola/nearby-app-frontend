import { ReactNode, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  children,
  className = ''
}: BottomSheetProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Sheet Container */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className={`relative w-full max-w-lg bg-white dark:bg-[#111315] border-t border-neutral-100 dark:border-neutral-800 rounded-t-[32px] p-6 shadow-2xl z-10 max-h-[90vh] overflow-y-auto ${className}`}
          >
            {/* Grabber Handle */}
            <div className="w-12 h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full mx-auto mb-5" />

            {/* Header */}
            {title && (
              <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100 mb-4 font-sans tracking-tight">
                {title}
              </h3>
            )}

            {/* Content */}
            <div className="font-sans text-sm text-neutral-600 dark:text-neutral-300">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
