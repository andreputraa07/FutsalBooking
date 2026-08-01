import { Building2, QrCode, Save, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { adminService } from "../../services/adminService";

const initial = {
  bank_name: "Bank BCA",
  bank_account: "",
  bank_holder: "",
  qris_image_url: "",
  payment_expiry_minutes: "30",
  cancellation_hours: "6",
};
export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    adminService
      .getSettings()
      .then((data) => setForm({ ...initial, ...data }))
      .catch((e) => showToast(e.message, "error"))
      .finally(() => setLoading(false));
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminService.saveSettings(form);
      showToast("Pengaturan berhasil disimpan.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };
  const input = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });
  return (
    <div className="mx-auto max-w-4xl">
      <p className="eyebrow">Konfigurasi aplikasi</p>
      <h1 className="page-title">Pengaturan</h1>
      <p className="page-subtitle">
        Atur rekening pembayaran dan kebijakan operasional.
      </p>
      <form onSubmit={submit} className="mt-7 space-y-6">
        <section className="card p-6">
          <h2 className="flex gap-2 text-lg font-extrabold">
            <Building2 className="text-emerald-700" />
            Rekening transfer
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Nama bank">
              <input className="input mt-2" {...input("bank_name")} />
            </Field>
            <Field label="Nomor rekening">
              <input className="input mt-2" {...input("bank_account")} />
            </Field>
            <Field label="Nama pemilik rekening">
              <input className="input mt-2" {...input("bank_holder")} />
            </Field>
            <Field label="URL gambar QRIS">
              <div className="relative mt-2">
                <QrCode className="input-icon" />
                <input
                  className="input pl-11"
                  {...input("qris_image_url")}
                  placeholder="https://..."
                />
              </div>
            </Field>
          </div>
        </section>
        <section className="card p-6">
          <h2 className="flex gap-2 text-lg font-extrabold">
            <Settings className="text-emerald-700" />
            Kebijakan booking
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Batas pembayaran (menit)">
              <input
                className="input mt-2"
                min="5"
                type="number"
                {...input("payment_expiry_minutes")}
              />
            </Field>
            <Field label="Batas pembatalan sebelum main (jam)">
              <input
                className="input mt-2"
                min="0"
                type="number"
                {...input("cancellation_hours")}
              />
            </Field>
          </div>
        </section>
        <div className="flex justify-end">
          <button className="btn-primary" disabled={loading}>
            <Save size={18} />
            {loading ? "Menyimpan..." : "Simpan pengaturan"}
          </button>
        </div>
      </form>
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
