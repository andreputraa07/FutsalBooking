import { Camera, Mail, Phone, Save, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { requireSupabase } from "../../services/supabaseClient";

export default function ProfilePage() {
  const { user, profile, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    avatar_url: "",
  });
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (profile)
      setForm({
        full_name: profile.full_name || "",
        phone: profile.phone || "",
        avatar_url: profile.avatar_url || "",
      });
  }, [profile]);
  const upload = async (file) => {
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      showToast("Foto profil harus berformat JPG, PNG, atau WebP.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Ukuran foto profil maksimal 5 MB.", "error");
      return;
    }
    setLoading(true);
    try {
      const path = `${user.id}/avatar-${Date.now()}.${file.name.split(".").pop()}`;
      const db = requireSupabase();
      const { error: uploadError } = await db.storage
        .from("avatars")
        .upload(path, file);
      if (uploadError) throw uploadError;
      const { data } = db.storage.from("avatars").getPublicUrl(path);
      setForm({ ...form, avatar_url: data.publicUrl });
      showToast("Foto siap disimpan.");
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.phone.trim()) {
      showToast("Nama dan nomor WhatsApp wajib diisi.", "error");
      return;
    }
    setLoading(true);
    try {
      await updateProfile(form);
      showToast("Profil berhasil diperbarui.");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow">Pengaturan akun</p>
      <h1 className="page-title">Profil Saya</h1>
      <p className="page-subtitle">
        Perbarui informasi yang digunakan pada booking.
      </p>
      <form onSubmit={submit} className="card mt-8 p-6 sm:p-8">
        <div className="flex flex-col items-center border-b border-slate-100 pb-7 sm:flex-row sm:gap-6">
          <div className="relative">
            <div className="grid size-28 place-items-center overflow-hidden rounded-full bg-emerald-100 text-3xl font-black text-emerald-800">
              {form.avatar_url ? (
                <img
                  className="h-full w-full object-cover"
                  src={form.avatar_url}
                  alt="Foto profil"
                />
              ) : (
                form.full_name?.[0] || <UserRound />
              )}
            </div>
            <label className="absolute bottom-0 right-0 grid size-9 cursor-pointer place-items-center rounded-full bg-emerald-800 text-white shadow">
              <Camera size={17} />
              <input
                className="sr-only"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => upload(e.target.files[0])}
              />
            </label>
          </div>
          <div className="mt-4 text-center sm:mt-0 sm:text-left">
            <h2 className="text-xl font-extrabold">{profile?.full_name}</h2>
            <p className="text-sm text-slate-500">
              Customer sejak{" "}
              {new Date(profile?.created_at || Date.now()).getFullYear()}
            </p>
          </div>
        </div>
        <div className="mt-7 grid gap-5">
          <label className="form-label">
            Nama lengkap
            <div className="relative mt-2">
              <UserRound className="input-icon" />
              <input
                className="input pl-11"
                value={form.full_name}
                onChange={(e) =>
                  setForm({ ...form, full_name: e.target.value })
                }
              />
            </div>
          </label>
          <label className="form-label">
            Nomor WhatsApp
            <div className="relative mt-2">
              <Phone className="input-icon" />
              <input
                className="input pl-11"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </label>
          <label className="form-label">
            Email
            <div className="relative mt-2">
              <Mail className="input-icon" />
              <input
                className="input pl-11 bg-slate-100"
                value={user?.email || ""}
                disabled
              />
            </div>
            <span className="mt-2 block text-xs font-normal text-slate-400">
              Email memerlukan verifikasi ulang dan tidak dapat diubah dari
              halaman ini.
            </span>
          </label>
        </div>
        <div className="mt-7 flex justify-end">
          <button className="btn-primary" disabled={loading}>
            <Save size={18} />
            {loading ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}
