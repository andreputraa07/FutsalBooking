import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { isValidEmail, validatePassword } from "../../utils/validation";
import { LoadingSpinner } from "../../components/common/LoadingSpinner";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const { user, isAdmin, loading: authLoading, signIn, signUp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });
  if (authLoading) return <LoadingSpinner label="Memeriksa akun..." />;
  if (user) return <Navigate to={isAdmin ? "/admin" : "/dashboard"} replace />;
  const update = (key) => (e) =>
    setForm({
      ...form,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    });
  const validate = () => {
    if (isRegister && !form.fullName.trim()) return "Nama lengkap wajib diisi.";
    if (!isValidEmail(form.email)) return "Masukkan alamat email yang valid.";
    if (isRegister && !form.phone.trim()) return "Nomor WhatsApp wajib diisi.";
    if (!validatePassword(form.password)) return "Password minimal 8 karakter.";
    if (isRegister && form.password !== form.confirmPassword)
      return "Konfirmasi password tidak sama.";
    if (isRegister && !form.terms)
      return "Anda harus menyetujui syarat dan ketentuan.";
    return "";
  };
  const submit = async (e) => {
    e.preventDefault();
    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }
    setLoading(true);
    setError("");
    try {
      if (isRegister) {
        await signUp(form);
        showToast(
          "Registrasi berhasil. Periksa email untuk verifikasi.",
          "success",
        );
        navigate("/login");
      } else {
        const { profile } = await signIn(form.email, form.password);
        showToast("Selamat datang kembali!");
        const from = location.state?.from;
        navigate(
          from?.pathname
            ? `${from.pathname}${from.search || ""}`
            : profile?.role === "admin"
              ? "/admin"
              : "/dashboard",
          { replace: true },
        );
      }
    } catch (err) {
      const message = err.message.includes("Invalid login")
        ? "Email atau password tidak sesuai."
        : err.message;
      setError(message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <div className="hidden bg-emerald-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-black">
          <CalendarCheck2 className="text-lime-400" />
          FutsalBooking
        </Link>
        <div className="max-w-xl">
          <p className="eyebrow-light">Satu akun, semua beres</p>
          <h1 className="mt-5 text-5xl font-black tracking-tight">
            Jadwal main tim Anda, selalu dalam kendali.
          </h1>
          <div className="mt-9 space-y-4 text-emerald-100">
            {[
              "Cek slot lapangan secara real-time",
              "Pantau pembayaran dan status booking",
              "Riwayat booking tersimpan rapi",
            ].map((text) => (
              <p key={text} className="flex gap-3">
                <CheckCircle2 className="text-lime-400" />
                {text}
              </p>
            ))}
          </div>
        </div>
        <p className="text-sm text-emerald-300">
          Booking lebih cepat. Main lebih tenang.
        </p>
      </div>
      <main className="flex min-h-screen items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-10 flex items-center justify-center gap-2 text-xl font-black text-emerald-950 lg:hidden"
          >
            <CalendarCheck2 className="text-lime-600" />
            FutsalBooking
          </Link>
          <p className="eyebrow">
            {isRegister ? "Buat akun baru" : "Selamat datang"}
          </p>
          <h1 className="mt-2 text-3xl font-black text-slate-950">
            {isRegister ? "Mulai booking lapangan" : "Masuk ke akun Anda"}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isRegister
              ? "Lengkapi data berikut untuk mendaftar."
              : "Masukkan email dan password yang terdaftar."}
          </p>
          {error && <div className="error-notice mt-5">{error}</div>}
          <form onSubmit={submit} className="mt-7 space-y-4">
            {isRegister && (
              <label className="form-label block">
                Nama lengkap
                <div className="relative mt-2">
                  <UserRound className="input-icon" />
                  <input
                    className="input pl-11"
                    value={form.fullName}
                    onChange={update("fullName")}
                    placeholder="Masukan nama lengkap.."
                    autoComplete="name"
                  />
                </div>
              </label>
            )}
            <label className="form-label block">
              Email
              <div className="relative mt-2">
                <Mail className="input-icon" />
                <input
                  className="input pl-11"
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  placeholder="Masukan alamat email.."
                  autoComplete="email"
                />
              </div>
            </label>
            {isRegister && (
              <label className="form-label block">
                Nomor WhatsApp
                <div className="relative mt-2">
                  <Phone className="input-icon" />
                  <input
                    className="input pl-11"
                    value={form.phone}
                    onChange={update("phone")}
                    placeholder="08xxxxxxxxxx"
                    autoComplete="tel"
                  />
                </div>
              </label>
            )}
            <label className="form-label block">
              Password
              <div className="relative mt-2">
                <LockKeyhole className="input-icon" />
                <input
                  className="input px-11"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={update("password")}
                  placeholder="Minimal 8 karakter"
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>
            {isRegister ? (
              <>
                <label className="form-label block">
                  Konfirmasi password
                  <input
                    className="input mt-2"
                    type="password"
                    value={form.confirmPassword}
                    onChange={update("confirmPassword")}
                    placeholder="Ulangi password"
                  />
                </label>
                <label className="flex gap-3 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={form.terms}
                    onChange={update("terms")}
                    className="size-4 accent-emerald-700"
                  />
                  Saya menyetujui syarat dan ketentuan FutsalBooking.
                </label>
              </>
            ) : (
              <div className="text-right">
                <Link
                  className="text-sm font-bold text-emerald-700"
                  to="/lupa-password"
                >
                  Lupa password?
                </Link>
              </div>
            )}
            <button
              disabled={loading}
              className="btn-primary btn-lg w-full justify-center"
            >
              {loading
                ? "Memproses..."
                : isRegister
                  ? "Daftar Sekarang"
                  : "Masuk"}
              <ArrowRight size={18} />
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <Link
              className="font-bold text-emerald-700"
              to={isRegister ? "/login" : "/register"}
            >
              {isRegister ? "Masuk" : "Daftar sekarang"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
