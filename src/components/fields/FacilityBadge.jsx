import { CircleCheck } from "lucide-react";
export default function FacilityBadge({ name }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
      <CircleCheck size={14} />
      {name}
    </span>
  );
}
