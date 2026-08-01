import { SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import { Skeleton } from "../../components/common/LoadingSpinner";
import {
  FilterDropdown,
  SearchInput,
} from "../../components/common/FormControls";
import FieldCard from "../../components/fields/FieldCard";
import { FIELD_TYPES } from "../../constants";
import { fieldService } from "../../services/fieldService";
import { isSupabaseConfigured } from "../../services/supabaseClient";

export default function FieldsPage() {
  const [params] = useSearchParams();
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    availability: "active",
    sort: "price_asc",
    maxPrice: "",
  });
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        setFields(await fieldService.list(filters));
        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [filters]);
  const visibleFields = fields.filter(
    (field) =>
      !filters.maxPrice ||
      Number(field.price_per_hour) <= Number(filters.maxPrice),
  );
  return (
    <>
      <section className="page-hero">
        <div className="container-app">
          <p className="eyebrow-light">Pilih venue terbaik</p>
          <h1>Daftar Lapangan Futsal</h1>
          <p>
            Bandingkan fasilitas, harga, dan jadwal sebelum melakukan booking.
          </p>
          {params.get("date") && (
            <div className="mt-5 inline-flex rounded-full bg-white/10 px-4 py-2 text-sm">
              Pencarian: {params.get("date")} pukul{" "}
              {params.get("time")?.replace(":", ".")}
            </div>
          )}
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="container-app">
          <div className="card p-5">
            <div className="mb-4 flex items-center gap-2 font-extrabold">
              <SlidersHorizontal size={20} className="text-emerald-700" />
              Cari & filter
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
              <SearchInput
                value={filters.search}
                onChange={(search) => setFilters({ ...filters, search })}
                placeholder="Cari nama lapangan"
              />
              <FilterDropdown
                label="Jenis lapangan"
                value={filters.type}
                onChange={(type) => setFilters({ ...filters, type })}
                options={[
                  { value: "", label: "Semua jenis" },
                  ...FIELD_TYPES.map((value) => ({ value, label: value })),
                ]}
              />
              <input
                className="input"
                type="number"
                min="0"
                placeholder="Harga maksimal"
                value={filters.maxPrice}
                onChange={(e) =>
                  setFilters({ ...filters, maxPrice: e.target.value })
                }
              />
              <FilterDropdown
                label="Ketersediaan"
                value={filters.availability}
                onChange={(availability) =>
                  setFilters({ ...filters, availability })
                }
                options={[
                  { value: "active", label: "Tersedia" },
                  { value: "all", label: "Semua" },
                  { value: "inactive", label: "Tidak aktif" },
                ]}
              />
              <FilterDropdown
                label="Urutkan"
                value={filters.sort}
                onChange={(sort) => setFilters({ ...filters, sort })}
                options={[
                  { value: "price_asc", label: "Harga terendah" },
                  { value: "price_desc", label: "Harga tertinggi" },
                ]}
              />
            </div>
          </div>
          {!isSupabaseConfigured && (
            <div className="setup-notice mt-6">
              Supabase belum dikonfigurasi. Isi file environment untuk memuat
              data lapangan.
            </div>
          )}
          {error && <div className="error-notice mt-6">{error}</div>}
          <div className="mt-8 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              <strong className="text-slate-900">{visibleFields.length}</strong>{" "}
              lapangan ditemukan
            </p>
          </div>
          <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? [1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-[430px]" />
                ))
              : visibleFields.map((field) => (
                  <FieldCard key={field.id} field={field} />
                ))}
          </div>
          {!loading && !visibleFields.length && (
            <div className="mt-6">
              <EmptyState
                title="Lapangan tidak ditemukan"
                description="Ubah kata pencarian atau filter Anda."
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
