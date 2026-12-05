import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import IconButton from './IconButton.jsx';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';
import { useScrollLock } from '../../hooks/useScrollLock.js';

/** Bottom sheet on phones, centred dialog on larger screens. size: md | lg */
export default function Modal({ open, title, description, onClose, children, footer, size = 'md' }) {
  const ref = useRef(null);
  const titleId = useId();
  const descId = useId();
  useFocusTrap(ref, open, onClose);
  useScrollLock(open);
  if (!open) return null;

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className={`modal modal--${size}`}
        tabIndex={-1}
      >
        <div className="modal__head">
          <div>
            <h2 className="modal__title" id={titleId}>{title}</h2>
            {description && <p className="modal__desc" id={descId}>{description}</p>}
          </div>
          <IconButton icon="x" label="Close dialog" onClick={onClose} />
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
