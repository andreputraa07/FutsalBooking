import {
  CalendarCheck2,
  CircleDollarSign,
  Clock3,
  Trophy,
  UsersRound,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { BookingStatusBadge } from "../../components/common/StatusBadge";
import { adminService } from "../../services/adminService";
import { useAsync } from "../../hooks/useAsync";
import { formatCurrency } from "../../utils/currency";
import { displayTime } from "../../utils/date";

export default function AdminDashboard() {
  const { data, loading, error } = useAsync(() => adminService.dashboard(), []);
  if (loading) return <LoadingSpinner label="Memuat ringkasan admin..." />;
  if (error) return <div className="error-notice">{error.message}</div>;
  const stats = data || {};
  const monthly = stats.monthly || [];
  return (
    <div>
      <p className="eyebrow">Pusat kendali</p>
      <h1 className="page-title">Dashboard Admin</h1>
      <p className="page-subtitle">
        Ringkasan operasional FutsalBooking hari ini.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat
          icon={CalendarCheck2}
          label="Booking hari ini"
          value={stats.today_bookings || 0}
        />
        <Stat
          icon={Clock3}
          label="Menunggu konfirmasi"
          value={stats.waiting_confirmation || 0}
        />
        <Stat
          icon={CircleDollarSign}
          label="Pendapatan bulan ini"
          value={formatCurrency(stats.month_revenue || 0)}
        />
        <Stat icon={UsersRound} label="Customer" value={stats.customers || 0} />
        <Stat
          icon={Trophy}
          label="Lapangan aktif"
          value={stats.active_fields || 0}
        />
      </div>
      <div className="mt-7 grid gap-6 xl:grid-cols-2">
        <ChartCard title="Booking bulanan">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="bookings" fill="#65a30d" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Pendapatan">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="revenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#047857" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#047857" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(v) => `${v / 1000000}jt`} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#047857"
                fill="url(#revenue)"
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
      <div className="mt-7 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <section className="card overflow-hidden">
          <div className="border-b p-5">
            <h2 className="text-lg font-extrabold">Booking terbaru</h2>
          </div>
          <div>
            {(stats.latest_bookings || []).length ? (
              (stats.latest_bookings || []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 border-b p-5 last:border-0"
                >
                  <div>
                    <p className="text-xs font-bold text-emerald-700">
                      {item.booking_code}
                    </p>
                    <p className="font-bold">{item.field_name}</p>
                    <p className="text-xs text-slate-400">
                      {item.customer_name}
                    </p>
                  </div>
                  <div className="text-right">
                    <BookingStatusBadge status={item.booking_status} />
                    <p className="mt-2 text-sm font-bold">
                      {formatCurrency(item.total_price)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="p-8 text-center text-sm text-slate-400">
                Belum ada booking.
              </p>
            )}
          </div>
        </section>
        <section className="card overflow-hidden">
          <div className="border-b p-5">
            <h2 className="text-lg font-extrabold">Jadwal hari ini</h2>
          </div>
          <div>
            {(stats.today_schedule || []).length ? (
              (stats.today_schedule || []).map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 border-b p-5 last:border-0"
                >
                  <span className="rounded-xl bg-emerald-100 px-3 py-2 text-sm font-black text-emerald-800">
                    {displayTime(item.start_time)}
                  </span>
                  <div>
                    <p className="font-bold">{item.field_name}</p>
                    <p className="text-xs text-slate-400">
                      {item.customer_name}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="p-8 text-center text-sm text-slate-400">
                Tidak ada jadwal hari ini.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
function Stat({ icon: Icon, label, value }) {
  return (
    <div className="card p-5">
      <span className="icon-tile">
        <Icon />
      </span>
      <p className="mt-4 text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-black text-slate-950">{value}</p>
    </div>
  );
}
function ChartCard({ title, children }) {
  return (
    <section className="card p-5">
      <h2 className="mb-6 text-lg font-extrabold">{title}</h2>
      {children}
    </section>
  );
}
