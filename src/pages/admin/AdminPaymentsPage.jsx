import { CheckCircle2, Eye, X, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { PaymentStatusBadge } from "../../components/common/StatusBadge";
import { useToast } from "../../contexts/ToastContext";
import { adminService } from "../../services/adminService";
import { paymentService } from "../../services/paymentService";
import { formatCurrency } from "../../utils/currency";
import { formatShortDate } from "../../utils/date";

export default function AdminPaymentsPage() {
  const { showToast } = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [proof, setProof] = useState("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const load = () => {
    setLoading(true);
    adminService
      .payments()
      .then(setPayments)
      .catch((e) => showToast(e.message, "error"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);
  const open = async (payment) => {
    setSelected(payment);
    setReason("");
    setNotes("");
    try {
      setProof(await paymentService.signedProofUrl(payment.payment_proof_url));
    } catch (e) {
      showToast(e.message, "error");
    }
  };
  const verify = async (approved) => {
    if (!approved && !reason.trim()) {
      showToast("Alasan penolakan wajib diisi.", "error");
      return;
    }
    try {
      await adminService.verifyPayment(selected.id, approved, reason, notes);
      showToast(approved ? "Pembayaran dikonfirmasi." : "Pembayaran ditolak.");
      setSelected(null);
      load();
    } catch (e) {
      showToast(e.message, "error");
    }
  };
  return (
    <div>
      <p className="eyebrow">Transaksi</p>
      <h1 className="page-title">Verifikasi Pembayaran</h1>
      <p className="page-subtitle">
        Periksa bukti transfer sebelum mengonfirmasi booking.
      </p>
      <div className="mt-7 overflow-x-auto rounded-3xl border bg-white">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Customer</th>
              <th>Lapangan</th>
              <th>Jumlah</th>
              <th>Metode</th>
              <th>Status</th>
              <th>Dikirim</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((item) => (
              <tr key={item.id}>
                <td className="font-mono font-bold text-emerald-700">
                  {item.bookings?.booking_code}
                </td>
                <td>
                  <strong>{item.profiles?.full_name}</strong>
                  <small>{item.profiles?.email}</small>
                </td>
                <td>{item.bookings?.fields?.name}</td>
                <td className="font-bold">{formatCurrency(item.amount)}</td>
                <td>
                  {item.payment_method === "qris" ? "QRIS" : "Transfer Bank"}
                </td>
                <td>
                  <PaymentStatusBadge status={item.status} />
                </td>
                <td>{formatShortDate(item.created_at)}</td>
                <td>
                  <button
                    className="btn-secondary btn-sm"
                    onClick={() => open(item)}
                  >
                    <Eye size={16} />
                    Periksa
                  </button>
                </td>
              </tr>
            ))}
            {!payments.length && !loading && (
              <tr>
                <td colSpan="8" className="py-14 text-center text-slate-400">
                  Belum ada pembayaran.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {selected && (
        <div className="modal-backdrop" onMouseDown={() => setSelected(null)}>
          <div
            className="modal-card max-h-[92vh] max-w-4xl overflow-y-auto"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              className="absolute right-5 top-5"
              onClick={() => setSelected(null)}
            >
              <X />
            </button>
            <div className="grid gap-7 lg:grid-cols-[1.2fr_.8fr]">
              <div>
                <p className="eyebrow">Bukti pembayaran</p>
                <h2 className="mt-2 text-2xl font-black">
                  {selected.bookings?.booking_code}
                </h2>
                <div className="mt-5 grid min-h-80 place-items-center overflow-hidden rounded-2xl bg-slate-100">
                  {proof ? (
                    selected.payment_proof_url
                      ?.toLowerCase()
                      .endsWith(".pdf") ? (
                      <iframe className="h-[500px] w-full" src={proof} />
                    ) : (
                      <img
                        className="max-h-[500px] w-full object-contain"
                        src={proof}
                        alt="Bukti pembayaran"
                      />
                    )
                  ) : (
                    <p className="text-slate-400">Memuat bukti...</p>
                  )}
                </div>
              </div>
              <div>
                <div className="rounded-2xl bg-emerald-950 p-5 text-white">
                  <p className="text-sm text-emerald-200">Jumlah pembayaran</p>
                  <p className="mt-1 text-3xl font-black text-lime-400">
                    {formatCurrency(selected.amount)}
                  </p>
                  <p className="mt-4 text-sm">
                    {selected.profiles?.full_name}
                    <br />
                    {selected.bookings?.fields?.name}
                  </p>
                </div>
                <label className="form-label mt-5 block">
                  Catatan admin
                  <textarea
                    className="input mt-2 min-h-20"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Catatan opsional"
                  />
                </label>
                <label className="form-label mt-4 block">
                  Alasan penolakan
                  <textarea
                    className="input mt-2 min-h-20"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Wajib jika pembayaran ditolak"
                  />
                </label>
                {selected.status === "waiting_verification" ? (
                  <div className="mt-5 grid gap-3">
                    <button
                      className="btn-primary justify-center"
                      onClick={() => verify(true)}
                    >
                      <CheckCircle2 size={18} />
                      Konfirmasi pembayaran
                    </button>
                    <button
                      className="btn-danger justify-center"
                      onClick={() => verify(false)}
                    >
                      <XCircle size={18} />
                      Tolak pembayaran
                    </button>
                  </div>
                ) : (
                  <div className="mt-5">
                    <PaymentStatusBadge status={selected.status} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
