import { Eye } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "../../components/common/StatusBadge";
import { bookingService } from "../../services/bookingService";
import { useAsync } from "../../hooks/useAsync";
import { formatCurrency } from "../../utils/currency";
import { displayTime, formatDate } from "../../utils/date";

const filters = [
  ["", "Semua"],
  ["pending_payment", "Menunggu pembayaran"],
  ["confirmed", "Dikonfirmasi"],
  ["completed", "Selesai"],
  ["cancelled", "Dibatalkan"],
];
export default function MyBookingsPage() {
  const [status, setStatus] = useState("");
  const { data, loading } = useAsync(
    () => bookingService.mine(status),
    [status],
  );
  return (
    <div>
      <p className="eyebrow">Riwayat pesanan</p>
      <h1 className="page-title">Booking Saya</h1>
      <p className="page-subtitle">
        Lihat seluruh booking dan status pembayarannya.
      </p>
      <div className="mt-7 flex gap-2 overflow-x-auto pb-2">
        {filters.map(([value, label]) => (
          <button
            key={value}
            onClick={() => setStatus(value)}
            className={`filter-chip ${status === value ? "filter-chip-active" : ""}`}
          >
            {label}
          </button>
        ))}
      </div>
      {loading ? (
        <LoadingSpinner />
      ) : !data?.length ? (
        <div className="mt-6">
          <EmptyState
            title="Tidak ada booking"
            description="Booking dengan status ini belum tersedia."
            action={
              <Link className="btn-primary" to="/lapangan">
                Booking sekarang
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <div className="hidden grid-cols-[1fr_1.2fr_1fr_1fr_1fr_auto] gap-4 border-b bg-slate-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500 lg:grid">
            <span>Kode</span>
            <span>Lapangan</span>
            <span>Jadwal</span>
            <span>Total</span>
            <span>Status</span>
            <span>Aksi</span>
          </div>
          {data.map((booking) => (
            <div
              key={booking.id}
              className="grid gap-4 border-b border-slate-100 p-5 last:border-0 lg:grid-cols-[1fr_1.2fr_1fr_1fr_1fr_auto] lg:items-center"
            >
              <div>
                <span className="data-label">Kode booking</span>
                <p className="font-mono text-sm font-bold text-emerald-700">
                  {booking.booking_code}
                </p>
              </div>
              <div>
                <span className="data-label">Lapangan</span>
                <p className="font-bold">{booking.fields?.name}</p>
                <p className="text-xs text-slate-400">
                  {booking.fields?.location}
                </p>
              </div>
              <div>
                <span className="data-label">Jadwal</span>
                <p className="text-sm font-semibold">
                  {formatDate(booking.booking_date)}
                </p>
                <p className="text-xs text-slate-400">
                  {displayTime(booking.start_time)}–
                  {displayTime(booking.end_time)} • {booking.duration} jam
                </p>
              </div>
              <div>
                <span className="data-label">Total</span>
                <p className="font-bold">
                  {formatCurrency(booking.total_price)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 lg:block lg:space-y-2">
                <BookingStatusBadge status={booking.booking_status} />
                <PaymentStatusBadge status={booking.payment_status} />
              </div>
              <Link
                className="icon-button"
                title="Lihat detail"
                to={`/booking-saya/${booking.id}`}
              >
                <Eye size={18} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
