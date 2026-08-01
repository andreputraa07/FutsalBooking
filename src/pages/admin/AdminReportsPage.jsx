import {
  CalendarRange,
  CircleDollarSign,
  Download,
  Trophy,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import EmptyState from "../../components/common/EmptyState";
import { useToast } from "../../contexts/ToastContext";
import { adminService } from "../../services/adminService";
import { formatCurrency } from "../../utils/currency";
import { todayJakarta } from "../../utils/date";

const monthStart = () => `${todayJakarta().slice(0, 8)}01`;
export default function AdminReportsPage() {
  const { showToast } = useToast();
  const [start, setStart] = useState(monthStart());
  const [end, setEnd] = useState(todayJakarta());
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const load = async () => {
    setLoading(true);
    try {
      setData(await adminService.report(start, end));
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const totals = useMemo(
    () => ({
      revenue: data.reduce((sum, item) => sum + Number(item.revenue || 0), 0),
      bookings: data.reduce(
        (sum, item) => sum + Number(item.booking_count || 0),
        0,
      ),
      top: [...data].sort((a, b) => b.booking_count - a.booking_count)[0],
    }),
    [data],
  );
  const exportCsv = () => {
    const rows = [
      ["Lapangan", "Jumlah Booking", "Pendapatan"],
      ...data.map((item) => [
        item.field_name,
        item.booking_count,
        item.revenue,
      ]),
    ];
    const blob = new Blob([rows.map((row) => row.join(",")).join("\n")], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-${start}-${end}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Analitik bisnis</p>
          <h1 className="page-title">Laporan Pendapatan</h1>
          <p className="page-subtitle">
            Analisis performa berdasarkan transaksi yang sudah lunas.
          </p>
        </div>
        <button
          className="btn-secondary"
          onClick={exportCsv}
          disabled={!data.length}
        >
          <Download size={17} />
          Unduh CSV
        </button>
      </div>
      <div className="card mt-7 grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto]">
        <label className="form-label">
          Dari tanggal
          <input
            className="input mt-2"
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label className="form-label">
          Sampai tanggal
          <input
            className="input mt-2"
            type="date"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
        <button
          className="btn-primary self-end"
          onClick={load}
          disabled={loading}
        >
          <CalendarRange size={18} />
          {loading ? "Memuat..." : "Terapkan"}
        </button>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Summary
          icon={CircleDollarSign}
          label="Total pendapatan"
          value={formatCurrency(totals.revenue)}
        />
        <Summary
          icon={CalendarRange}
          label="Booking lunas"
          value={totals.bookings}
        />
        <Summary
          icon={Trophy}
          label="Paling sering dipesan"
          value={totals.top?.field_name || "-"}
        />
      </div>
      <section className="card mt-6 p-5">
        <h2 className="text-lg font-extrabold">Pendapatan per lapangan</h2>
        {data.length ? (
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="field_name" />
                <YAxis tickFormatter={(v) => `${v / 1000000}jt`} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="revenue" fill="#047857" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState
              title="Belum ada pendapatan"
              description="Tidak ada pembayaran lunas pada rentang tanggal ini."
            />
          </div>
        )}
      </section>
    </div>
  );
}
function Summary({ icon: Icon, label, value }) {
  return (
    <div className="card flex gap-4 p-5">
      <span className="icon-tile">
        <Icon />
      </span>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-1 text-xl font-black">{value}</p>
      </div>
    </div>
  );
}
