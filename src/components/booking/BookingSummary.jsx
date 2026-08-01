import { CalendarDays, Clock3, MapPin } from "lucide-react";
import { formatCurrency } from "../../utils/currency";
import { displayTime, formatDate } from "../../utils/date";
export default function BookingSummary({
  field,
  date,
  startTime,
  endTime,
  duration,
  total,
}) {
  return (
    <div className="rounded-3xl bg-emerald-950 p-6 text-white">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-lime-400">
        Ringkasan booking
      </p>
      <h3 className="mt-2 text-xl font-extrabold">
        {field?.name || "Pilih lapangan"}
      </h3>
      <div className="mt-5 space-y-3 text-sm text-emerald-50">
        <p className="flex gap-2">
          <MapPin size={18} />
          {field?.location || "-"}
        </p>
        <p className="flex gap-2">
          <CalendarDays size={18} />
          {formatDate(date)}
        </p>
        <p className="flex gap-2">
          <Clock3 size={18} />
          {displayTime(startTime)}–{displayTime(endTime)} ({duration || 0} jam)
        </p>
      </div>
      <div className="mt-6 flex items-end justify-between border-t border-emerald-800 pt-5">
        <span className="text-sm text-emerald-200">Total pembayaran</span>
        <strong className="text-2xl text-lime-400">
          {formatCurrency(total)}
        </strong>
      </div>
    </div>
  );
}
