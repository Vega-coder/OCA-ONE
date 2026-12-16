import React from 'react';
import { createPortal } from 'react-dom';

/**
 * Modal portalizado en document.body para evitar recortes por transformaciones CSS
 * (como .fade-in-view) y garantizar desplazamiento interno con cabecera y pie fijos.
 */
export default function LogisticaModal({
  show,
  title,
  onClose,
  onSubmit,
  size = '',
  footer,
  children
}) {
  if (!show) return null;

  const maxWidth = size === 'lg' ? '820px' : size === 'sm' ? '380px' : '540px';

  return createPortal(
    <div
      className="fade show"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1055,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-content bg-body border-0 shadow-lg w-100 overflow-hidden"
        style={{
          maxWidth,
          maxHeight: 'calc(100vh - 2rem)',
          borderRadius: '16px',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div className="modal-header border-bottom px-4 py-3 flex-shrink-0">
          <h5 className="modal-title font-heading fw-bold mb-0">{title}</h5>
          <button type="button" className="btn-close" aria-label="Cerrar" onClick={onClose}></button>
        </div>

        {onSubmit ? (
          <form onSubmit={onSubmit} className="d-flex flex-column flex-grow-1 overflow-hidden">
            <div className="modal-body p-4 flex-grow-1" style={{ overflowY: 'auto' }}>
              {children}
            </div>
            {footer && (
              <div className="modal-footer border-top px-4 py-3 flex-shrink-0">
                {footer}
              </div>
            )}
          </form>
        ) : (
          <>
            <div className="modal-body p-4 flex-grow-1" style={{ overflowY: 'auto' }}>
              {children}
            </div>
            {footer && (
              <div className="modal-footer border-top px-4 py-3 flex-shrink-0">
                {footer}
              </div>
            )}
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
