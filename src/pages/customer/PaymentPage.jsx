import { Building2, Clock3, Copy, QrCode, ShieldCheck } from "lucide-react";
import { useParams } from "react-router-dom";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import UploadPaymentProof from "../../components/payment/UploadPaymentProof";
import { BookingStatusBadge } from "../../components/common/StatusBadge";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { bookingService } from "../../services/bookingService";
import { paymentService } from "../../services/paymentService";
import { useAsync } from "../../hooks/useAsync";
import { formatCurrency } from "../../utils/currency";
import { formatShortDate } from "../../utils/date";

export default function PaymentPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    data: booking,
    loading,
    error,
    refetch,
  } = useAsync(() => bookingService.get(id), [id]);
  const { data: settings } = useAsync(() => paymentService.settings(), []);
  const bank = {
    name: settings?.bank_name || "Bank belum diatur",
    account: settings?.bank_account || "Belum diatur",
    holder: settings?.bank_holder || "Belum diatur",
  };
  const copy = async (value) => {
    await navigator.clipboard.writeText(value);
    showToast("Berhasil disalin.", "info");
  };
  if (loading) return <LoadingSpinner />;
  if (error || !booking)
    return (
      <div className="error-notice">
        {error?.message || "Booking tidak ditemukan."}
      </div>
    );
  const uploaded = booking.payment_status !== "unpaid";
  return (
    <div className="mx-auto max-w-5xl">
      <p className="eyebrow">Pembayaran manual</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">Selesaikan pembayaran</h1>
        <BookingStatusBadge status={booking.booking_status} />
      </div>
      <p className="page-subtitle">
        Gunakan kode booking <strong>{booking.booking_code}</strong> sebagai
        referensi.
      </p>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-3xl bg-emerald-950 p-7 text-white">
            <p className="text-sm text-emerald-200">Total yang harus dibayar</p>
            <div className="mt-2 flex items-end justify-between gap-3">
              <p className="text-4xl font-black text-lime-400">
                {formatCurrency(booking.total_price)}
              </p>
              <button
                className="btn-white-outline btn-sm"
                onClick={() => copy(String(booking.total_price))}
              >
                <Copy size={15} />
                Salin
              </button>
            </div>
            <div className="mt-6 flex gap-2 border-t border-emerald-800 pt-5 text-sm text-emerald-200">
              <Clock3 size={18} />
              <span>
                Batas pembayaran:{" "}
                {booking.payment_deadline
                  ? formatShortDate(booking.payment_deadline)
                  : "30 menit setelah booking"}
              </span>
            </div>
          </section>
          <section className="card p-6">
            <div className="flex items-center gap-3">
              <span className="icon-tile">
                <Building2 />
              </span>
              <div>
                <p className="text-xs text-slate-400">Transfer bank</p>
                <h2 className="text-lg font-extrabold">{bank.name}</h2>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-slate-50 p-5">
              <p className="text-xs text-slate-400">Nomor rekening</p>
              <div className="mt-1 flex justify-between">
                <p className="text-xl font-black tracking-wider">
                  {bank.account}
                </p>
                <button onClick={() => copy(bank.account)}>
                  <Copy size={18} />
                </button>
              </div>
              <p className="mt-3 text-xs text-slate-400">Atas nama</p>
              <p className="font-bold">{bank.holder}</p>
            </div>
          </section>
          <section className="card p-6">
            <div className="flex items-center gap-3">
              <span className="icon-tile">
                <QrCode />
              </span>
              <div>
                <p className="text-xs text-slate-400">Pembayaran QRIS</p>
                <h2 className="text-lg font-extrabold">Pindai kode QR</h2>
              </div>
            </div>
            <div className="mt-5 grid aspect-square max-w-xs place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-center">
              {settings?.qris_image_url ? (
                <img
                  className="h-full w-full object-contain p-4"
                  src={settings.qris_image_url}
                  alt="Kode QRIS"
                />
              ) : (
                <div>
                  <QrCode className="mx-auto text-emerald-800" size={96} />
                  <p className="mt-3 text-xs text-slate-400">
                    Gambar QRIS belum diatur admin.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
        <aside className="space-y-5">
          <div className="card p-5">
            <p className="text-xs text-slate-400">Booking</p>
            <p className="font-mono font-bold text-emerald-700">
              {booking.booking_code}
            </p>
            <h3 className="mt-2 text-xl font-black">{booking.fields?.name}</h3>
            <p className="mt-2 text-sm text-slate-500">
              Pastikan jumlah transfer sama persis dengan total pembayaran.
            </p>
          </div>
          {uploaded ? (
            <div className="success-notice">
              <ShieldCheck />
              <div>
                <p className="font-bold">Bukti sudah terkirim</p>
                <p className="text-sm">
                  Admin sedang memverifikasi pembayaran Anda.
                </p>
              </div>
            </div>
          ) : (
            <UploadPaymentProof
              booking={booking}
              userId={user.id}
              onUploaded={refetch}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
