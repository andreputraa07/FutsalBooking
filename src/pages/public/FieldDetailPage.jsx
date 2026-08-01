import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import FieldGallery from "../../components/fields/FieldGallery";
import FacilityBadge from "../../components/fields/FacilityBadge";
import TimeSlotPicker from "../../components/booking/TimeSlotPicker";
import BookingSummary from "../../components/booking/BookingSummary";
import { useAuth } from "../../contexts/AuthContext";
import { fieldService } from "../../services/fieldService";
import { formatCurrency } from "../../utils/currency";
import { addMinutes, formatDate, todayJakarta } from "../../utils/date";
import {
  createTimeSlots,
  hasScheduleConflict,
  timeToMinutes,
} from "../../utils/booking";

export default function FieldDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [field, setField] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [date, setDate] = useState(todayJakarta());
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState(1);
  const [availability, setAvailability] = useState({
    bookings: [],
    blocked: [],
  });
  useEffect(() => {
    fieldService
      .getBySlug(slug)
      .then(setField)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [slug]);
  useEffect(() => {
    if (field?.id && date)
      fieldService
        .getAvailability(field.id, date)
        .then(setAvailability)
        .catch((e) => setError(e.message));
  }, [field?.id, date]);
  const hours = field?.operating_hours?.find(
    (item) => item.day_of_week === new Date(`${date}T12:00:00`).getDay(),
  );
  const slots = useMemo(
    () =>
      createTimeSlots(
        hours?.open_time || "08:00",
        hours?.close_time || "23:00",
      ),
    [hours],
  );
  const endTime = startTime ? addMinutes(startTime, duration * 60) : "";
  const unavailable = slots.filter((slot) => {
    const end = addMinutes(slot, 60);
    const bookingConflict = hasScheduleConflict(
      slot,
      end,
      availability.bookings,
    );
    const blockConflict = availability.blocked.some(
      (block) =>
        block.is_full_day ||
        (timeToMinutes(slot) < timeToMinutes(block.end_time) &&
          timeToMinutes(end) > timeToMinutes(block.start_time)),
    );
    return bookingConflict || blockConflict;
  });
  const conflict =
    startTime && hasScheduleConflict(startTime, endTime, availability.bookings);
  const proceed = () => {
    if (conflict) return;
    const target = `/booking/baru?field=${field.id}&date=${date}&start=${startTime}&duration=${duration}`;
    navigate(user ? target : "/login", {
      state: user ? undefined : { from: { pathname: target } },
    });
  };
  if (loading) return <LoadingSpinner label="Memuat detail lapangan..." />;
  if (error || !field)
    return (
      <div className="container-app py-24">
        <div className="error-notice">
          {error || "Lapangan tidak ditemukan."}
        </div>
      </div>
    );
  const facilities =
    field.field_facilities?.map((item) => item.facilities).filter(Boolean) ||
    [];
  return (
    <section className="section bg-slate-50">
      <div className="container-app">
        <Link
          to="/lapangan"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-600"
        >
          <ArrowLeft size={17} />
          Kembali ke daftar
        </Link>
        <div className="grid gap-8 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <FieldGallery field={field} />
            <div className="mt-8 card p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="eyebrow">{field.field_type}</p>
                  <h1 className="mt-2 text-3xl font-black text-slate-950 sm:text-4xl">
                    {field.name}
                  </h1>
                  <p className="mt-3 flex gap-2 text-slate-500">
                    <MapPin size={18} />
                    {field.location}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-black text-emerald-800">
                    {formatCurrency(field.price_per_hour)}
                  </p>
                  <p className="text-right text-xs text-slate-400">per jam</p>
                </div>
              </div>
              <p className="mt-7 leading-7 text-slate-600">
                {field.description || "Deskripsi lapangan belum tersedia."}
              </p>
              <div className="mt-8 grid gap-5 border-y border-slate-100 py-6 sm:grid-cols-3">
                <div className="flex gap-3">
                  <UsersRound className="text-emerald-700" />
                  <div>
                    <p className="text-xs text-slate-400">Kapasitas</p>
                    <p className="font-bold">{field.capacity || "-"} orang</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock3 className="text-emerald-700" />
                  <div>
                    <p className="text-xs text-slate-400">Jam operasional</p>
                    <p className="font-bold">
                      {hours?.is_closed
                        ? "Tutup"
                        : `${hours?.open_time?.slice(0, 5) || "08:00"}–${hours?.close_time?.slice(0, 5) || "23:00"}`}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <ShieldCheck className="text-emerald-700" />
                  <div>
                    <p className="text-xs text-slate-400">Status</p>
                    <p className="font-bold text-emerald-700">
                      {field.is_active ? "Tersedia" : "Tidak aktif"}
                    </p>
                  </div>
                </div>
              </div>
              <h2 className="mt-7 text-lg font-extrabold">Fasilitas</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {facilities.map((f) => (
                  <FacilityBadge key={f.id} name={f.name} />
                ))}
              </div>
              <h2 className="mt-7 text-lg font-extrabold">Alamat</h2>
              <p className="mt-2 text-slate-600">{field.address || "-"}</p>
              <h2 className="mt-7 text-lg font-extrabold">
                Peraturan lapangan
              </h2>
              <p className="mt-2 whitespace-pre-line text-slate-600">
                {field.rules ||
                  "Gunakan sepatu futsal dan datang 15 menit sebelum jadwal bermain."}
              </p>
            </div>
          </div>
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="card p-6">
              <h2 className="text-xl font-extrabold">Pilih jadwal bermain</h2>
              <label className="form-label mt-5 block">
                Tanggal
                <div className="relative mt-2">
                  <CalendarDays className="input-icon" />
                  <input
                    type="date"
                    min={todayJakarta()}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setStartTime("");
                    }}
                    className="input pl-11"
                  />
                </div>
              </label>
              <div className="mt-5">
                <p className="form-label mb-3">
                  Jam tersedia • {formatDate(date)}
                </p>
                {hours?.is_closed ? (
                  <div className="error-notice">
                    Lapangan tutup pada hari ini.
                  </div>
                ) : (
                  <TimeSlotPicker
                    slots={slots}
                    value={startTime}
                    onChange={setStartTime}
                    unavailable={unavailable}
                  />
                )}
              </div>
              <label className="form-label mt-5 block">
                Durasi bermain
                <select
                  className="input mt-2"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                >
                  {[1, 2, 3, 4].map((value) => (
                    <option key={value} value={value}>
                      {value} jam
                    </option>
                  ))}
                </select>
              </label>
              {conflict && (
                <div className="error-notice mt-4">
                  Jadwal yang dipilih sudah dipesan. Silakan pilih waktu lain.
                </div>
              )}
            </div>
            <BookingSummary
              field={field}
              date={date}
              startTime={startTime}
              endTime={endTime}
              duration={duration}
              total={field.price_per_hour * duration}
            />
            <button
              onClick={proceed}
              disabled={!startTime || conflict || !field.is_active}
              className="btn-accent btn-lg w-full justify-center"
            >
              Booking Lapangan
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
