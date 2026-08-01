import { X } from "lucide-react";

export default function ConfirmationModal({
  open,
  title,
  description,
  confirmLabel = "Ya, lanjutkan",
  danger = false,
  onConfirm,
  onClose,
  children,
}) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          className="absolute right-4 top-4 text-slate-400"
          onClick={onClose}
          aria-label="Tutup"
        >
          <X />
        </button>
        <h2 className="text-xl font-extrabold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
        {children}
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-secondary" onClick={onClose}>
            Batal
          </button>
          <button
            className={danger ? "btn-danger" : "btn-primary"}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
