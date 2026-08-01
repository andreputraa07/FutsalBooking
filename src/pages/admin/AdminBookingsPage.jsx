import { Eye, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  BookingStatusBadge,
  PaymentStatusBadge,
} from "../../components/common/StatusBadge";
import { BOOKING_STATUS } from "../../constants";
import { useToast } from "../../contexts/ToastContext";
import { adminService } from "../../services/adminService";
import { formatCurrency } from "../../utils/currency";
import { displayTime, formatDate } from "../../utils/date";

export default function AdminBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);
  const load = () => {
    setLoading(true);
    adminService
      .bookings()
      .then(setBookings)
      .catch((e) => showToast(e.message, "error"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);
  const visible = useMemo(
    () =>
      bookings.filter(
        (item) =>
          (!status || item.booking_status === status) &&
          (!search ||
            `${item.booking_code} ${item.profiles?.full_name} ${item.fields?.name}`
              .toLowerCase()
              .includes(search.toLowerCase())),
      ),
    [bookings, status, search],
  );
  const update = async (bookingStatus) => {
    try {
      await adminService.updateBooking(selected.id, {
        booking_status: bookingStatus,
      });
      showToast("Status booking diperbarui.");
      setSelected(null);
      load();
    } catch (e) {
      showToast(e.message, "error");
    }
  };
  return (
    <div>
      <p className="eyebrow">Operasional</p>
      <h1 className="page-title">Kelola Booking</h1>
      <p className="page-subtitle">
        Pantau dan perbarui seluruh pesanan customer.
      </p>
      <div className="card mt-7 grid gap-3 p-4 md:grid-cols-[1fr_220px]">
        <label className="relative">
          <Search className="input-icon" />
          <input
            className="input pl-11"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, customer, lapangan"
          />
        </label>
        <select
          className="input"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Semua status</option>
          {Object.entries(BOOKING_STATUS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-6 overflow-x-auto rounded-3xl border bg-white">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Kode booking</th>
              <th>Customer</th>
              <th>Lapangan</th>
              <th>Tanggal & jam</th>
              <th>Total</th>
              <th>Pembayaran</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td className="font-mono font-bold text-emerald-700">
                  {item.booking_code}
                </td>
                <td>
                  <strong>{item.profiles?.full_name}</strong>
                  <small>{item.profiles?.email}</small>
                </td>
                <td>{item.fields?.name}</td>
                <td>
                  {formatDate(item.booking_date)}
                  <small>
                    {displayTime(item.start_time)}–{displayTime(item.end_time)}
                  </small>
                </td>
                <td className="font-bold">
                  {formatCurrency(item.total_price)}
                </td>
                <td>
                  <PaymentStatusBadge status={item.payment_status} />
                </td>
                <td>
                  <BookingStatusBadge status={item.booking_status} />
                </td>
                <td>
                  <button
                    className="icon-button"
                    onClick={() => setSelected(item)}
                  >
                    <Eye size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {!visible.length && !loading && (
              <tr>
                <td colSpan="8" className="py-14 text-center text-slate-400">
                  Booking tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {selected && (
        <div className="modal-backdrop" onMouseDown={() => setSelected(null)}>
          <div
            className="modal-card max-w-xl"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              className="absolute right-5 top-5"
              onClick={() => setSelected(null)}
            >
              <X />
            </button>
            <p className="eyebrow">{selected.booking_code}</p>
            <h2 className="mt-2 text-2xl font-black">
              {selected.fields?.name}
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-5 text-sm">
              <div>
                <p className="text-slate-400">Customer</p>
                <p className="font-bold">{selected.profiles?.full_name}</p>
              </div>
              <div>
                <p className="text-slate-400">Jadwal</p>
                <p className="font-bold">
                  {formatDate(selected.booking_date)}
                  <br />
                  {displayTime(selected.start_time)}–
                  {displayTime(selected.end_time)}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Total</p>
                <p className="font-bold">
                  {formatCurrency(selected.total_price)}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Status saat ini</p>
                <BookingStatusBadge status={selected.booking_status} />
              </div>
            </div>
            <label className="form-label mt-5 block">
              Ubah status
              <select
                className="input mt-2"
                defaultValue={selected.booking_status}
                onChange={(e) => update(e.target.value)}
              >
                {Object.entries(BOOKING_STATUS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
