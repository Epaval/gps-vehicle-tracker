'use client';

import { useEffect, useRef } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  type?: 'success' | 'error' | 'warning' | 'confirm' | 'info';
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
}

export default function Modal({
  isOpen,
  onClose,
  onConfirm,
  type = 'info',
  title,
  message,
  confirmText = 'Aceptar',
  cancelText = 'Cancelar',
  isLoading = false,
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const typeConfig = {
    success: {
      icon: '🎉',
      bg: 'from-green-500/20 to-green-600/10',
      border: 'border-green-500/50',
      iconBg: 'bg-green-500/20',
      button: 'bg-green-600 hover:bg-green-700',
    },
    error: {
      icon: '❌',
      bg: 'from-red-500/20 to-red-600/10',
      border: 'border-red-500/50',
      iconBg: 'bg-red-500/20',
      button: 'bg-red-600 hover:bg-red-700',
    },
    warning: {
      icon: '⚠️',
      bg: 'from-yellow-500/20 to-yellow-600/10',
      border: 'border-yellow-500/50',
      iconBg: 'bg-yellow-500/20',
      button: 'bg-yellow-600 hover:bg-yellow-700',
    },
    confirm: {
      icon: '🔄',
      bg: 'from-blue-500/20 to-blue-600/10',
      border: 'border-blue-500/50',
      iconBg: 'bg-blue-500/20',
      button: 'bg-blue-600 hover:bg-blue-700',
    },
    info: {
      icon: 'ℹ️',
      bg: 'from-blue-500/20 to-purple-600/10',
      border: 'border-blue-500/50',
      iconBg: 'bg-blue-500/20',
      button: 'bg-blue-600 hover:bg-blue-700',
    },
  };

  const config = typeConfig[type];

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className={`w-full max-w-md bg-gradient-to-br ${config.bg} backdrop-blur-xl rounded-2xl border ${config.border} shadow-2xl transform animate-scaleIn`}
      >
        {/* Header con icono */}
        <div className="p-6 text-center">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${config.iconBg} mb-4`}>
            <span className="text-4xl">{config.icon}</span>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
          <p className="text-blue-100 text-sm leading-relaxed">{message}</p>
        </div>

        {/* Footer con botones */}
        <div className="px-6 pb-6 flex gap-3">
          {onConfirm ? (
            <>
              <button
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-lg transition disabled:opacity-50"
              >
                {cancelText}
              </button>
              <button
                onClick={onConfirm}
                disabled={isLoading}
                className={`flex-1 py-3 ${config.button} text-white font-semibold rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2`}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Procesando...
                  </>
                ) : (
                  confirmText
                )}
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className={`w-full py-3 ${config.button} text-white font-semibold rounded-lg transition`}
            >
              {confirmText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}