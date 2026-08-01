import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  MessageSquareText,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import BookingSummary from "../../components/booking/BookingSummary";
import TimeSlotPicker from "../../components/booking/TimeSlotPicker";
import { PAYMENT_METHODS } from "../../constants";
import { useToast } from "../../contexts/ToastContext";
import { bookingService } from "../../services/bookingService";
import { fieldService } from "../../services/fieldService";
import { addMinutes, formatDate, todayJakarta } from "../../utils/date";
import {
  createTimeSlots,
  hasScheduleConflict,
  timeToMinutes,
} from "../../utils/booking";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";

export default function CreateBookingPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [field, setField] = useState(null);
  const [date, setDate] = useState(params.get("date") || todayJakarta());
  const [startTime, setStartTime] = useState(params.get("start") || "");
  const [duration, setDuration] = useState(
    Math.max(1, Number(params.get("duration")) || 1),
  );
  const [method, setMethod] = useState("bank_transfer");
  const [notes, setNotes] = useState("");
  const [availability, setAvailability] = useState({
    bookings: [],
    blocked: [],
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    fieldService
      .getById(params.get("field"))
      .then(setField)
      .catch((e) => showToast(e.message, "error"))
      .finally(() => setLoading(false));
  }, [params]);
  useEffect(() => {
    if (field?.id)
      fieldService
        .getAvailability(field.id, date)
        .then(setAvailability)
        .catch((e) => showToast(e.message, "error"));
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
  const conflict =
    startTime &&
    (hasScheduleConflict(startTime, endTime, availability.bookings) ||
      availability.blocked.some(
        (block) =>
          block.is_full_day ||
          (timeToMinutes(startTime) < timeToMinutes(block.end_time) &&
            timeToMinutes(endTime) > timeToMinutes(block.start_time)),
      ));
  const unavailable = slots.filter((slot) =>
    hasScheduleConflict(slot, addMinutes(slot, 60), availability.bookings),
  );
  const total = (field?.price_per_hour || 0) * duration;
  const submit = async () => {
    if (!startTime) {
      showToast("Pilih jam mulai.", "error");
      return;
    }
    if (date < todayJakarta()) {
      showToast("Tanggal booking tidak boleh di masa lalu.", "error");
      return;
    }
    if (conflict) {
      showToast(
        "Jadwal yang dipilih sudah dipesan. Silakan pilih waktu lain.",
        "error",
      );
      return;
    }
    setSubmitting(true);
    try {
      const booking = await bookingService.create({
        fieldId: field.id,
        bookingDate: date,
        startTime,
        duration,
        paymentMethod: method,
        notes,
      });
      showToast("Booking berhasil dibuat.");
      navigate(`/pembayaran/${booking.id}`);
    } catch (error) {
      const message =
        error.message.toLowerCase().includes("bentrok") ||
        error.message.toLowerCase().includes("conflict")
          ? "Jadwal yang dipilih sudah dipesan. Silakan pilih waktu lain."
          : error.message;
      showToast(message, "error");
      fieldService.getAvailability(field.id, date).then(setAvailability);
    } finally {
      setSubmitting(false);
    }
  };
  if (loading) return <LoadingSpinner label="Menyiapkan booking..." />;
  if (!field)
    return <div className="error-notice">Lapangan tidak ditemukan.</div>;
  return (
    <div className="mx-auto max-w-6xl">
      <Link
        to={`/lapangan/${field.slug}`}
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-500"
      >
        <ArrowLeft size={17} />
        Kembali ke lapangan
      </Link>
      <div className="mt-5">
        <p className="eyebrow">Booking baru</p>
        <h1 className="page-title">Atur jadwal bermain</h1>
        <p className="page-subtitle">
          Pastikan tanggal dan jam sudah sesuai sebelum mengonfirmasi.
        </p>
      </div>
      <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_380px]">
        <div className="card p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="form-label">
              Tanggal bermain
              <div className="relative mt-2">
                <CalendarDays className="input-icon" />
                <input
                  className="input pl-11"
                  type="date"
                  min={todayJakarta()}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setStartTime("");
                  }}
                />
              </div>
            </label>
            <label className="form-label">
              Durasi
              <select
                className="input mt-2"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              >
                {[1, 2, 3, 4].map((item) => (
                  <option key={item} value={item}>
                    {item} jam
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-7">
            <p className="form-label mb-3">
              Pilih jam mulai • {formatDate(date)}
            </p>
            <TimeSlotPicker
              slots={slots}
              value={startTime}
              onChange={setStartTime}
              unavailable={unavailable}
            />
            {conflict && (
              <div className="error-notice mt-4">
                Jadwal yang dipilih sudah dipesan. Silakan pilih waktu lain.
              </div>
            )}
          </div>
          <div className="mt-7">
            <p className="form-label mb-3 flex gap-2">
              <CreditCard size={17} />
              Metode pembayaran
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((item) => (
                <label
                  key={item.value}
                  className={`choice-card ${method === item.value ? "choice-card-active" : ""}`}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="method"
                    value={item.value}
                    checked={method === item.value}
                    onChange={() => setMethod(item.value)}
                  />
                  <CreditCard size={20} />
                  <span className="font-bold">{item.label}</span>
                </label>
              ))}
            </div>
          </div>
          <label className="form-label mt-7 block">
            <span className="flex gap-2">
              <MessageSquareText size={17} />
              Catatan tambahan
            </span>
            <textarea
              className="input mt-2 min-h-28 resize-y"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              placeholder="Contoh: perlu sewa bola dan rompi"
            />
          </label>
        </div>
        <aside className="space-y-4">
          <BookingSummary
            field={field}
            date={date}
            startTime={startTime}
            endTime={endTime}
            duration={duration}
            total={total}
          />
          <div className="card p-5 text-sm text-slate-500">
            <p className="font-bold text-slate-900">Batas pembayaran</p>
            <p className="mt-1">
              Selesaikan pembayaran maksimal 30 menit setelah booking dibuat.
            </p>
          </div>
          <button
            className="btn-accent btn-lg w-full justify-center"
            onClick={submit}
            disabled={submitting || conflict || !startTime}
          >
            {submitting ? "Menyimpan booking..." : "Konfirmasi Booking"}
          </button>
        </aside>
      </div>
    </div>
  );
}
