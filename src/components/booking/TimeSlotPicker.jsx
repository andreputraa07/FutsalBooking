import { Clock3 } from "lucide-react";
export default function TimeSlotPicker({
  slots,
  value,
  onChange,
  unavailable = [],
}) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {slots.map((slot) => {
        const disabled = unavailable.includes(slot);
        return (
          <button
            type="button"
            key={slot}
            disabled={disabled}
            onClick={() => onChange(slot)}
            className={`time-slot ${value === slot ? "time-slot-active" : ""}`}
          >
            <Clock3 size={15} />
            {slot.replace(":", ".")}
          </button>
        );
      })}
    </div>
  );
}
