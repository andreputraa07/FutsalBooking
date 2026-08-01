import { ArrowLeft, Mail } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { requireSupabase } from "../../services/supabaseClient";
import { useToast } from "../../contexts/ToastContext";
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await requireSupabase().auth.resetPasswordForEmail(
        email,
        { redirectTo: `${window.location.origin}/reset-password` },
      );
      if (error) throw error;
      showToast("Tautan reset password telah dikirim.");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="auth-simple">
      <div className="w-full max-w-md card p-7 sm:p-9">
        <Link
          to="/login"
          className="inline-flex gap-2 text-sm font-bold text-slate-500"
        >
          <ArrowLeft size={17} />
          Kembali
        </Link>
        <span className="icon-tile mt-7">
          <Mail />
        </span>
        <h1 className="mt-5 text-3xl font-black">Lupa password?</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Masukkan email terdaftar. Kami akan mengirim tautan untuk membuat
          password baru.
        </p>
        <form onSubmit={submit} className="mt-7">
          <label className="form-label">
            Email
            <input
              className="input mt-2"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
            />
          </label>
          <button
            className="btn-primary btn-lg mt-5 w-full justify-center"
            disabled={loading}
          >
            {loading ? "Mengirim..." : "Kirim tautan reset"}
          </button>
        </form>
      </div>
    </div>
  );
}
