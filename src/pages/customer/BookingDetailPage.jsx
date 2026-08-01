import {
  ArrowLeft,
  CalendarDays,
  Check,
  CircleDot,
  Clock3,
  MapPin,
  UserRound,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ConfirmationModal from "../../components/common/ConfirmationModal";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "../../components/common/StatusBadge";
import { useToast } from "../../contexts/ToastContext";
import { bookingService } from "../../services/bookingService";
import { paymentService } from "../../services/paymentService";
import { useAsync } from "../../hooks/useAsync";
import { formatCurrency } from "../../utils/currency";
import { displayTime, formatDate, formatShortDate } from "../../utils/date";

export default function BookingDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const {
    data: booking,
    loading,
    error,
    refetch,
  } = useAsync(() => bookingService.get(id), [id]);
  const { data: settings } = useAsync(() => paymentService.settings(), []);
  const [modal, setModal] = useState(false);
  const [reason, setReason] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const cancel = async () => {
    try {
      await bookingService.cancel(id, reason || "Dibatalkan oleh customer");
      showToast("Booking berhasil dibatalkan.");
      setModal(false);
      refetch();
    } catch (e) {
      showToast(e.message, "error");
    }
  };
  const openProof = async (path) => {
    try {
      setProofUrl(await paymentService.signedProofUrl(path));
    } catch (e) {
      showToast(e.message, "error");
    }
  };
  if (loading) return <LoadingSpinner />;
  if (error || !booking)
    return (
      <div className="error-notice">
        {error?.message || "Booking tidak ditemukan."}
      </div>
    );
  const playAt = new Date(
    `${booking.booking_date}T${booking.start_time}+07:00`,
  );
  const canCancel =
    ["pending_payment", "waiting_confirmation", "confirmed"].includes(
      booking.booking_status,
    ) &&
    playAt.getTime() >
      Date.now() + Number(settings?.cancellation_hours || 6) * 60 * 60 * 1000;
  const payment = booking.payments?.[0];
  const logs = [...(booking.booking_status_logs || [])].sort(
    (a, b) => new Date(a.created_at) - new Date(b.created_at),
  );
  return (
    <div className="mx-auto max-w-6xl">
      <Link
        to="/booking-saya"
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"
      >
        <ArrowLeft size={17} />
        Kembali
      </Link>
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Detail booking</p>
          <h1 className="page-title font-mono">{booking.booking_code}</h1>
          <p className="page-subtitle">
            Dibuat {formatShortDate(booking.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <BookingStatusBadge status={booking.booking_status} />
          <PaymentStatusBadge status={booking.payment_status} />
        </div>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-extrabold">Informasi bermain</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Info
                icon={MapPin}
                label="Lapangan"
                value={booking.fields?.name}
              />
              <Info
                icon={CalendarDays}
                label="Tanggal"
                value={formatDate(booking.booking_date)}
              />
              <Info
                icon={Clock3}
                label="Waktu"
                value={`${displayTime(booking.start_time)}–${displayTime(booking.end_time)} (${booking.duration} jam)`}
              />
              <Info
                icon={UserRound}
                label="Customer"
                value={booking.profiles?.full_name}
              />
            </div>
            {booking.notes && (
              <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold text-slate-400">
                  CATATAN CUSTOMER
                </p>
                <p className="mt-1 text-sm">{booking.notes}</p>
              </div>
            )}
          </section>
          <section className="card p-6">
            <h2 className="text-lg font-extrabold">Timeline status</h2>
            <div className="mt-6 space-y-0">
              {logs.length ? (
                logs.map((log, index) => (
                  <div
                    key={log.id}
                    className="relative flex gap-4 pb-7 last:pb-0"
                  >
                    <div className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                      <Check size={16} />
                    </div>
                    {index < logs.length - 1 && (
                      <span className="absolute left-[15px] top-8 h-[calc(100%-24px)] w-px bg-slate-200" />
                    )}
                    <div>
                      <BookingStatusBadge status={log.new_status} />
                      <p className="mt-2 text-xs text-slate-400">
                        {formatShortDate(log.created_at)}
                      </p>
                      {log.notes && (
                        <p className="mt-1 text-sm text-slate-500">
                          {log.notes}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex gap-4">
                  <CircleDot className="text-emerald-700" />
                  <p className="text-sm text-slate-500">
                    Booking dibuat dan menunggu proses berikutnya.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
        <aside className="space-y-5">
          <section className="rounded-3xl bg-emerald-950 p-6 text-white">
            <h2 className="text-lg font-extrabold">Rincian pembayaran</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-emerald-200">
                <span>Harga per jam</span>
                <span>{formatCurrency(booking.price_per_hour)}</span>
              </div>
              <div className="flex justify-between text-emerald-200">
                <span>Durasi</span>
                <span>{booking.duration} jam</span>
              </div>
              <div className="flex justify-between border-t border-emerald-800 pt-4 text-lg font-black">
                <span>Total</span>
                <span className="text-lime-400">
                  {formatCurrency(booking.total_price)}
                </span>
              </div>
            </div>
            {booking.payment_status === "unpaid" && (
              <Link
                to={`/pembayaran/${booking.id}`}
                className="btn-accent mt-6 w-full justify-center"
              >
                Bayar sekarang
              </Link>
            )}
            {payment?.payment_proof_url && (
              <button
                className="btn-white-outline mt-3 w-full justify-center"
                onClick={() => openProof(payment.payment_proof_url)}
              >
                Lihat bukti pembayaran
              </button>
            )}
          </section>
          {booking.admin_notes && (
            <div className="card p-5">
              <p className="text-sm font-extrabold">Catatan admin</p>
              <p className="mt-2 text-sm text-slate-500">
                {booking.admin_notes}
              </p>
            </div>
          )}
          {payment?.rejection_reason && (
            <div className="error-notice">
              <strong>Alasan penolakan:</strong>
              <br />
              {payment.rejection_reason}
            </div>
          )}
          {canCancel && (
            <button
              className="btn-danger w-full justify-center"
              onClick={() => setModal(true)}
            >
              <XCircle size={18} />
              Batalkan booking
            </button>
          )}
        </aside>
      </div>
      <ConfirmationModal
        open={modal}
        title="Batalkan booking?"
        description="Jadwal akan dilepas dan tindakan ini tidak dapat dibatalkan."
        danger
        confirmLabel="Ya, batalkan"
        onClose={() => setModal(false)}
        onConfirm={cancel}
      >
        <label className="form-label mt-5 block">
          Alasan pembatalan
          <textarea
            className="input mt-2 min-h-24"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Tuliskan alasan pembatalan"
          />
        </label>
      </ConfirmationModal>
      {proofUrl && (
        <div className="modal-backdrop" onMouseDown={() => setProofUrl("")}>
          <div
            className="modal-card max-w-3xl"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              className="absolute right-4 top-4"
              onClick={() => setProofUrl("")}
            >
              <XCircle />
            </button>
            <h2 className="text-xl font-extrabold">Bukti pembayaran</h2>
            {payment.payment_proof_url.endsWith(".pdf") ? (
              <iframe className="mt-5 h-[70vh] w-full" src={proofUrl} />
            ) : (
              <img
                className="mt-5 max-h-[70vh] w-full object-contain"
                src={proofUrl}
                alt="Bukti pembayaran"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-1 shrink-0 text-emerald-700" size={20} />
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-1 font-bold text-slate-900">{value || "-"}</p>
      </div>
    </div>
  );
}
