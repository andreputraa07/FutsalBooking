import { ArrowRight, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/currency";
import FacilityBadge from "./FacilityBadge";

export default function FieldCard({ field }) {
  const facilities =
    field.field_facilities?.map((item) => item.facilities).filter(Boolean) ||
    [];
  return (
    <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[16/10] overflow-hidden bg-emerald-950">
        <img
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          src={field.main_image_url || "/field-placeholder.svg"}
          alt={field.name}
        />
        <span
          className={`absolute left-4 top-4 badge ${field.is_active ? "badge-green" : "badge-red"}`}
        >
          {field.is_active ? "Tersedia" : "Tidak aktif"}
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-lime-600">
              {field.field_type}
            </p>
            <h3 className="mt-1 text-xl font-extrabold text-slate-900">
              {field.name}
            </h3>
          </div>
          <div className="text-right">
            <p className="font-extrabold text-emerald-800">
              {formatCurrency(field.price_per_hour)}
            </p>
            <p className="text-xs text-slate-400">per jam</p>
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin size={15} />
          {field.location || "Lokasi belum diatur"}
        </p>
        <div className="mt-4 flex min-h-8 flex-wrap gap-2">
          {facilities.slice(0, 3).map((facility) => (
            <FacilityBadge key={facility.id} name={facility.name} />
          ))}
        </div>
        <Link
          to={`/lapangan/${field.slug}`}
          className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold text-emerald-800"
        >
          Lihat detail <ArrowRight size={18} />
        </Link>
      </div>
    </article>
  );
}
