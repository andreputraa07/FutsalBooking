import {
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Star,
  ToggleLeft,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import ConfirmationModal from "../../components/common/ConfirmationModal";
import EmptyState from "../../components/common/EmptyState";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";
import { FIELD_TYPES } from "../../constants";
import { useToast } from "../../contexts/ToastContext";
import { adminService } from "../../services/adminService";
import { formatCurrency } from "../../utils/currency";
import { slugify } from "../../utils/validation";

const initial = {
  name: "",
  slug: "",
  description: "",
  field_type: "Sintetis",
  price_per_hour: "",
  location: "",
  address: "",
  capacity: 10,
  rules: "",
  is_active: true,
  facilityIds: [],
};
export default function AdminFieldsPage() {
  const { showToast } = useToast();
  const [fields, setFields] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(initial);
  const [files, setFiles] = useState([]);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState("");
  const load = async () => {
    setLoading(true);
    try {
      const [data, facilityData] = await Promise.all([
        adminService.fields(),
        adminService.facilities(),
      ]);
      setFields(data);
      setFacilities(facilityData);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const open = (field = null) => {
    setForm(
      field
        ? {
            ...initial,
            ...field,
            price_per_hour: Number(field.price_per_hour),
            facilityIds:
              field.field_facilities?.map((item) => item.facility_id) || [],
          }
        : initial,
    );
    setFiles([]);
    setModal(true);
  };
  const save = async (e) => {
    e.preventDefault();
    if (Number(form.price_per_hour) < 0) {
      showToast("Harga tidak boleh negatif.", "error");
      return;
    }
    setLoading(true);
    try {
      await adminService.saveFieldWithRelations(
        {
          ...form,
          slug: form.slug || slugify(form.name),
          price_per_hour: Number(form.price_per_hour),
          capacity: Number(form.capacity),
        },
        files,
      );
      showToast(`Lapangan berhasil ${form.id ? "diperbarui" : "ditambahkan"}.`);
      setModal(false);
      await load();
    } catch (err) {
      showToast(err.message, "error");
      setLoading(false);
    }
  };
  const remove = async () => {
    try {
      await adminService.deleteField(deleting.id);
      showToast("Lapangan berhasil dihapus.");
      setDeleting(null);
      load();
    } catch (e) {
      showToast(e.message, "error");
    }
  };
  const toggleFacility = (id) =>
    setForm({
      ...form,
      facilityIds: form.facilityIds.includes(id)
        ? form.facilityIds.filter((item) => item !== id)
        : [...form.facilityIds, id],
    });
  const setPrimary = async (image) => {
    try {
      await adminService.setPrimaryImage(form.id, image.id, image.image_url);
      setForm({
        ...form,
        main_image_url: image.image_url,
        field_images: form.field_images.map((item) => ({
          ...item,
          is_primary: item.id === image.id,
        })),
      });
      showToast("Foto utama berhasil diperbarui.");
      load();
    } catch (error) {
      showToast(error.message, "error");
    }
  };
  const visible = fields.filter((field) =>
    field.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Kelola venue</p>
          <h1 className="page-title">Lapangan</h1>
          <p className="page-subtitle">
            Tambah, ubah, dan atur ketersediaan lapangan.
          </p>
        </div>
        <button className="btn-primary" onClick={() => open()}>
          <Plus size={18} />
          Tambah lapangan
        </button>
      </div>
      <div className="relative mt-7 max-w-sm">
        <Search className="input-icon" />
        <input
          className="input pl-11"
          placeholder="Cari lapangan"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {loading && !modal ? (
        <LoadingSpinner />
      ) : !visible.length ? (
        <div className="mt-7">
          <EmptyState
            title="Belum ada lapangan"
            description="Tambahkan lapangan pertama untuk mulai menerima booking."
          />
        </div>
      ) : (
        <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((field) => (
            <article key={field.id} className="card overflow-hidden">
              <img
                className="aspect-[16/8] w-full bg-emerald-950 object-cover"
                src={field.main_image_url || "/field-placeholder.svg"}
                alt={field.name}
              />
              <div className="p-5">
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase text-lime-600">
                      {field.field_type}
                    </p>
                    <h3 className="mt-1 text-xl font-black">{field.name}</h3>
                  </div>
                  <span
                    className={`badge ${field.is_active ? "badge-green" : "badge-red"}`}
                  >
                    {field.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <p className="mt-3 font-extrabold text-emerald-800">
                  {formatCurrency(field.price_per_hour)}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    /jam
                  </span>
                </p>
                <div className="mt-5 flex gap-2 border-t pt-4">
                  <button
                    className="btn-secondary btn-sm flex-1 justify-center"
                    onClick={() => open(field)}
                  >
                    <Pencil size={16} />
                    Ubah
                  </button>
                  <button
                    className="icon-button text-red-600"
                    onClick={() => setDeleting(field)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" onMouseDown={() => setModal(false)}>
          <div
            className="modal-card max-h-[92vh] max-w-3xl overflow-y-auto"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              className="absolute right-5 top-5"
              onClick={() => setModal(false)}
            >
              <X />
            </button>
            <h2 className="text-2xl font-black">
              {form.id ? "Ubah lapangan" : "Tambah lapangan"}
            </h2>
            <form onSubmit={save} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nama">
                  <input
                    className="input mt-2"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        name: e.target.value,
                        slug: form.id ? form.slug : slugify(e.target.value),
                      })
                    }
                  />
                </Field>
                <Field label="Slug">
                  <input
                    className="input mt-2"
                    required
                    value={form.slug}
                    onChange={(e) =>
                      setForm({ ...form, slug: slugify(e.target.value) })
                    }
                  />
                </Field>
                <Field label="Jenis">
                  <select
                    className="input mt-2"
                    value={form.field_type}
                    onChange={(e) =>
                      setForm({ ...form, field_type: e.target.value })
                    }
                  >
                    {FIELD_TYPES.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Harga per jam">
                  <input
                    className="input mt-2"
                    required
                    min="0"
                    type="number"
                    value={form.price_per_hour}
                    onChange={(e) =>
                      setForm({ ...form, price_per_hour: e.target.value })
                    }
                  />
                </Field>
                <Field label="Lokasi">
                  <input
                    className="input mt-2"
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                  />
                </Field>
                <Field label="Kapasitas">
                  <input
                    className="input mt-2"
                    min="1"
                    type="number"
                    value={form.capacity}
                    onChange={(e) =>
                      setForm({ ...form, capacity: e.target.value })
                    }
                  />
                </Field>
              </div>
              <Field label="Deskripsi">
                <textarea
                  className="input mt-2 min-h-24"
                  value={form.description || ""}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </Field>
              <Field label="Alamat lengkap">
                <textarea
                  className="input mt-2 min-h-20"
                  value={form.address || ""}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                />
              </Field>
              <Field label="Peraturan">
                <textarea
                  className="input mt-2 min-h-20"
                  value={form.rules || ""}
                  onChange={(e) => setForm({ ...form, rules: e.target.value })}
                />
              </Field>
              <Field label="Fasilitas">
                <div className="mt-2 flex flex-wrap gap-2">
                  {facilities.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => toggleFacility(item.id)}
                      className={`filter-chip ${form.facilityIds.includes(item.id) ? "filter-chip-active" : ""}`}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </Field>
              <label className="choice-card">
                <ImagePlus />
                <span>
                  <strong>Upload foto lapangan</strong>
                  <span className="block text-xs text-slate-400">
                    Bisa pilih beberapa gambar
                  </span>
                </span>
                <input
                  className="sr-only"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setFiles([...e.target.files])}
                />
              </label>
              {files.length > 0 && (
                <p className="text-sm text-emerald-700">
                  {files.length} foto dipilih.
                </p>
              )}
              {form.field_images?.length > 0 && (
                <div>
                  <p className="form-label mb-2">Foto tersimpan</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {form.field_images.map((image) => (
                      <button
                        type="button"
                        key={image.id}
                        onClick={() => setPrimary(image)}
                        className={`relative overflow-hidden rounded-xl border-2 ${image.is_primary ? "border-lime-500" : "border-transparent"}`}
                        title="Jadikan foto utama"
                      >
                        <img
                          className="aspect-video w-full object-cover"
                          src={image.image_url}
                          alt="Foto lapangan"
                        />
                        {image.is_primary && (
                          <span className="absolute right-1 top-1 rounded-full bg-lime-400 p-1 text-emerald-950">
                            <Star size={13} fill="currentColor" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  className="size-5 accent-emerald-700"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({ ...form, is_active: e.target.checked })
                  }
                />
                <ToggleLeft />
                Lapangan aktif
              </label>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setModal(false)}
                >
                  Batal
                </button>
                <button className="btn-primary" disabled={loading}>
                  {loading ? "Menyimpan..." : "Simpan lapangan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmationModal
        open={Boolean(deleting)}
        title="Hapus lapangan?"
        description={`${deleting?.name || ""} akan dihapus. Data booking terkait dapat mencegah penghapusan.`}
        danger
        onClose={() => setDeleting(null)}
        onConfirm={remove}
      />
    </div>
  );
}
function Field({ label, children }) {
  return (
    <label className="form-label block">
      {label}
      {children}
    </label>
  );
}
