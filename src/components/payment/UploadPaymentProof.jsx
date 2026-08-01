import { FileUp, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { paymentService } from "../../services/paymentService";
import { useToast } from "../../contexts/ToastContext";

export default function UploadPaymentProof({ booking, userId, onUploaded }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await paymentService.upload({
        file,
        booking,
        userId,
        method: booking.payment_method || "bank_transfer",
      });
      showToast("Bukti pembayaran berhasil dikirim.");
      onUploaded?.();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={submit} className="card p-6">
      <h3 className="flex items-center gap-2 text-lg font-extrabold">
        <FileUp className="text-emerald-700" />
        Unggah bukti pembayaran
      </h3>
      <label className="mt-5 flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center hover:border-emerald-500">
        <FileUp className="mb-3 text-emerald-700" />
        <span className="font-bold">
          {file?.name || "Pilih JPG, PNG, atau PDF"}
        </span>
        <span className="mt-1 text-xs text-slate-400">Maksimal 5 MB</span>
        <input
          className="sr-only"
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          onChange={(e) => setFile(e.target.files[0])}
        />
      </label>
      <p className="mt-3 flex gap-2 text-xs text-slate-500">
        <ShieldCheck size={15} />
        File disimpan secara privat dan hanya dapat dilihat Anda serta admin.
      </p>
      <button className="btn-primary mt-5 w-full" disabled={!file || loading}>
        {loading ? "Mengunggah..." : "Kirim bukti pembayaran"}
      </button>
    </form>
  );
}
