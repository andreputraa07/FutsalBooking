import {
  ArrowRight,
  CalendarCheck2,
  Clock3,
  Plus,
  ReceiptText,
} from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { BookingStatusBadge } from "../../components/common/StatusBadge";
import { useAuth } from "../../contexts/AuthContext";
import { bookingService } from "../../services/bookingService";
import { useAsync } from "../../hooks/useAsync";
import { formatCurrency } from "../../utils/currency";
import { displayTime, formatDate } from "../../utils/date";

export default function CustomerDashboard() {
  const { profile } = useAuth();
  const { data: bookings, loading } = useAsync(() => bookingService.mine(), []);
  if (loading) return <LoadingSpinner />;
  const list = bookings || [];
  const active = list.filter((b) =>
    ["pending_payment", "waiting_confirmation", "confirmed"].includes(
      b.booking_status,
    ),
  );
  const next = active
    .filter((b) => new Date(`${b.booking_date}T${b.start_time}`) >= new Date())
    .sort((a, b) =>
      `${a.booking_date}${a.start_time}`.localeCompare(
        `${b.booking_date}${b.start_time}`,
      ),
    )[0];
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Dashboard customer</p>
          <h1 className="page-title">
            Halo, {profile?.full_name?.split(" ")[0] || "Pemain"}!
          </h1>
          <p className="page-subtitle">
            Pantau booking dan jadwal main Anda di sini.
          </p>
        </div>
        <Link to="/lapangan" className="btn-primary">
          <Plus size={18} />
          Booking lapangan
        </Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat
          icon={CalendarCheck2}
          label="Booking aktif"
          value={active.length}
        />
        <Stat icon={ReceiptText} label="Total booking" value={list.length} />
        <Stat
          icon={Clock3}
          label="Booking terakhir"
          value={
            list[0]?.booking_date
              ? formatDate(list[0].booking_date).replace(/^\w+, /, "")
              : "-"
          }
        />
      </div>
      <section className="mt-8">
        <div className="section-heading">
          <div>
            <h2 className="text-xl font-extrabold">Booking berikutnya</h2>
            <p className="text-sm text-slate-500">
              Jadwal terdekat yang perlu Anda perhatikan.
            </p>
          </div>
          <Link className="text-link" to="/booking-saya">
            Lihat semua <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mt-5">
          {next ? (
            <div className="card grid gap-5 p-6 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-mono text-sm font-bold text-emerald-700">
                    {next.booking_code}
                  </p>
                  <BookingStatusBadge status={next.booking_status} />
                </div>
                <h3 className="mt-3 text-2xl font-black">
                  {next.fields?.name}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {formatDate(next.booking_date)} •{" "}
                  {displayTime(next.start_time)}–{displayTime(next.end_time)}
                </p>
              </div>
              <div className="md:text-right">
                <p className="text-xs text-slate-400">Total</p>
                <p className="text-xl font-black text-emerald-800">
                  {formatCurrency(next.total_price)}
                </p>
                <Link
                  className="btn-secondary btn-sm mt-3"
                  to={`/booking-saya/${next.id}`}
                >
                  Lihat detail
                </Link>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Belum ada jadwal bermain"
              description="Temukan lapangan dan buat booking pertama Anda."
              action={
                <Link className="btn-primary" to="/lapangan">
                  Cari lapangan
                </Link>
              }
            />
          )}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-extrabold">Booking terakhir</h2>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {list.slice(0, 4).map((booking) => (
            <Link
              key={booking.id}
              to={`/booking-saya/${booking.id}`}
              className="card flex items-center justify-between gap-4 p-5 transition hover:border-emerald-300"
            >
              <div>
                <p className="text-xs font-bold text-emerald-700">
                  {booking.booking_code}
                </p>
                <h3 className="mt-1 font-extrabold">{booking.fields?.name}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(booking.booking_date)} •{" "}
                  {displayTime(booking.start_time)}
                </p>
              </div>
              <BookingStatusBadge status={booking.booking_status} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
function Stat({ icon: Icon, label, value }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className="icon-tile">
        <Icon />
      </span>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-black text-slate-900">{value}</p>
      </div>
    </div>
  );
}
