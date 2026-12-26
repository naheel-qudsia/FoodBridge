import { useEffect, useId, useRef, type ReactNode } from "react";
import Button from "./Button";

interface ModalProps {
  open: boolean;
  title: string;
  description?: string;
  wide?: boolean;
  closeDisabled?: boolean;
  onClose: () => void;
  children?: ReactNode;
  footer?: ReactNode;
}

export default function Modal({ open, title, description, wide = false, closeDisabled = false, onClose, children, footer }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const id = useId();

  // Native modal dialogs make the background inert and contain keyboard focus.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    headingRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog ref={dialogRef} className={`modal-dialog ${wide ? "modal-dialog--wide" : ""}`}
      aria-labelledby={`${id}-heading`} aria-describedby={description ? `${id}-description` : undefined}
      onCancel={(event) => { event.preventDefault(); if (!closeDisabled) onClose(); }}
      onClick={(event) => {
        if (closeDisabled || event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
      }}>
      <div className="modal-header">
        <div>
          <h2 id={`${id}-heading`} ref={headingRef} tabIndex={-1}>{title}</h2>
          {description && <p id={`${id}-description`} style={{ marginTop: 4, fontSize: "var(--text-sm)", color: "var(--color-basil-muted)" }}>{description}</p>}
        </div>
        <Button variant="quiet" size="sm" onClick={onClose} disabled={closeDisabled} aria-label="Close dialog">Close</Button>
      </div>
      {children}
      {footer && <div className="modal-footer">{footer}</div>}
    </dialog>
  );
}
