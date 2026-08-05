import React from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  zIndex?: number;
}

const Modal = ({ isOpen, onClose, children, zIndex = 50 }: ModalProps) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          style={{ zIndex }}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="fixed inset-0 flex items-center justify-center pointer-events-none p-4"
          style={{ zIndex: zIndex + 10 }}
        >
          <div className="bg-white/20 dark:bg-zinc-950/40 backdrop-blur-3xl w-full max-w-2xl rounded-[40px] overflow-hidden shadow-2xl dark:shadow-2xl dark:shadow-black/50 pointer-events-auto flex flex-col max-h-[90vh] relative border border-white/20 dark:border-zinc-800/50">
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 bg-black/20 hover:bg-black/40 backdrop-blur-md text-white rounded-full z-50 transition-colors"
            >
              <X size={20} />
            </button>
            <div className="flex-1 overflow-y-auto">{children}</div>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

export default Modal;
