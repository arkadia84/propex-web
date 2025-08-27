"use client";
import React, { useEffect, useRef, FC } from 'react';
import { FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

interface IModalProps {
  isOpen: boolean,
  onClose: () => void,
  title: string,
  children: React.ReactNode,
  hideHeader?: boolean
  className?: string
  classNameContent?: string
}

const Modal:FC<IModalProps> = ({ isOpen, onClose, title, children, hideHeader = false, className = '', classNameContent = '' }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = ""; // Reset on unmount
    };
  }, [isOpen]);


  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={`fixed inset-0 z-50 flex items-center justify-center bg-[#00000080] ${className}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            ref={modalRef}
            className={`bg-white rounded-3xl max-md:rounded-none overflow-hidden w-full max-w-lg md:max-w-[554px] max-h-[100dvh] overflow-y-auto shadow-lg ${classNameContent}`}
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Header */}
            {
              hideHeader ? null :
                <div className="flex items-center justify-between p-4 border-b border-[#D9DFDF]">
                  <button onClick={onClose} className="cursor-pointer">
                    <FiX size={16} />
                  </button>
                  <h2 className="text-base font-openSans font-semibold text-center flex-grow">{title}</h2>
                  <div className="w-8"></div>
                </div>
            }
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Modal
