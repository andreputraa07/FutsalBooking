import { LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requireSupabase } from "../../services/supabaseClient";
import { useToast } from "../../contexts/ToastContext";
import { validatePassword } from "../../utils/validation";
export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    if (!validatePassword(password)) {
      showToast("Password minimal 8 karakter.", "error");
      return;
    }
    if (password !== confirm) {
      showToast("Konfirmasi password tidak sama.", "error");
      return;
    }
    setLoading(true);
    try {
      const { error } = await requireSupabase().auth.updateUser({ password });
      if (error) throw error;
      showToast("Password berhasil diperbarui.");
      navigate("/dashboard");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="auth-simple">
      <form onSubmit={submit} className="w-full max-w-md card p-7 sm:p-9">
        <span className="icon-tile">
          <LockKeyhole />
        </span>
        <h1 className="mt-5 text-3xl font-black">Buat password baru</h1>
        <p className="mt-2 text-sm text-slate-500">
          Gunakan minimal 8 karakter yang sulit ditebak.
        </p>
        <label className="form-label mt-7 block">
          Password baru
          <input
            className="input mt-2"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label className="form-label mt-4 block">
          Konfirmasi password
          <input
            className="input mt-2"
            type="password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </label>
        <button
          className="btn-primary btn-lg mt-6 w-full justify-center"
          disabled={loading}
        >
          {loading ? "Menyimpan..." : "Simpan password"}
        </button>
      </form>
    </div>
  );
}
