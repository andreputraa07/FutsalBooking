import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Headphones,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  UsersRound,
  Wifi,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import heroImage from "../../assets/futsal-hero.png";
import FieldCard from "../../components/fields/FieldCard";
import EmptyState from "../../components/common/EmptyState";
import { Skeleton } from "../../components/common/LoadingSpinner";
import { fieldService } from "../../services/fieldService";
import { isSupabaseConfigured } from "../../services/supabaseClient";
import { todayJakarta } from "../../utils/date";
import { useAsync } from "../../hooks/useAsync";

const advantages = [
  [
    CalendarDays,
    "Booking real-time",
    "Lihat ketersediaan jadwal secara langsung tanpa perlu telepon.",
    "emerald",
  ],
  [
    ShieldCheck,
    "Pembayaran aman",
    "Bukti pembayaran tersimpan privat dan diverifikasi admin.",
    "blue",
  ],
  [
    Trophy,
    "Lapangan terpilih",
    "Informasi fasilitas, harga, dan foto lapangan yang transparan.",
    "amber",
  ],
  [
    Headphones,
    "Bantuan responsif",
    "Tim kami siap membantu kendala booking dan pembayaran.",
    "violet",
  ],
];
const steps = [
  [
    "01",
    "Pilih lapangan",
    "Temukan lapangan sesuai lokasi, tipe, dan anggaran.",
    "lime",
  ],
  [
    "02",
    "Tentukan jadwal",
    "Pilih tanggal, jam mulai, dan durasi bermain.",
    "cyan",
  ],
  [
    "03",
    "Bayar & bermain",
    "Kirim bukti pembayaran dan tunggu konfirmasi.",
    "amber",
  ],
];
const facilities = [
  [Wifi, "Wi-Fi"],
  [MapPin, "Parkir luas"],
  [UsersRound, "Ruang ganti"],
  [Sparkles, "Toilet bersih"],
  [Trophy, "Sewa bola"],
  [CheckCircle2, "Mushola"],
];

export default function HomePage() {
  const navigate = useNavigate();
  const [date, setDate] = useState(todayJakarta());
  const [time, setTime] = useState("19:00");
  const { data: fields, loading } = useAsync(
    () =>
      isSupabaseConfigured ? fieldService.popular(3) : Promise.resolve([]),
    [],
  );
  const search = (event) => {
    event.preventDefault();
    navigate(`/lapangan?date=${date}&time=${time}`);
  };
  return (
    <>
      <section className="relative isolate min-h-[720px] bg-emerald-950 text-white">
        <img
          src={heroImage}
          alt="Lapangan futsal indoor modern"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-emerald-950 via-emerald-950/90 to-emerald-950/10" />
        <div className="container-app flex min-h-[650px] items-center py-20">
          <div className="max-w-3xl">
            <span className="eyebrow-light">
              Booking cepat, main lebih tenang
            </span>
            <h1 className="mt-6 max-w-2xl text-5xl font-black leading-[1.03] tracking-[-.04em] sm:text-6xl lg:text-7xl">
              Booking Lapangan Futsal Jadi{" "}
              <span className="text-lime-400">Lebih Mudah</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-emerald-100">
              Pilih lapangan, tentukan jadwal, dan lakukan booking secara online
              dalam beberapa langkah.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/lapangan" className="btn-accent btn-lg">
                Booking Sekarang <ArrowRight size={19} />
              </Link>
              <a href="#cara-booking" className="btn-white-outline btn-lg">
                Lihat cara booking
              </a>
            </div>
            <div className="mt-9 flex flex-wrap gap-5 text-sm text-emerald-100">
              <span className="flex gap-2">
                <CheckCircle2 className="text-lime-400" size={18} />
                Jadwal real-time
              </span>
              <span className="flex gap-2">
                <CheckCircle2 className="text-lime-400" size={18} />
                Tanpa biaya tersembunyi
              </span>
              <span className="flex gap-2">
                <CheckCircle2 className="text-lime-400" size={18} />
                Konfirmasi cepat
              </span>
            </div>
          </div>
        </div>
        <div className="container-app relative z-10 -mt-8 -mb-20">
          <form
            onSubmit={search}
            className="hero-search-panel mx-auto grid max-w-[960px] gap-4 p-5 text-slate-900 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end md:px-6 md:py-5"
          >
            <label className="form-label">
              Tanggal bermain
              <div className="relative mt-2">
                <CalendarDays className="input-icon" />
                <input
                  className="input pl-11"
                  type="date"
                  min={todayJakarta()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </label>
            <label className="form-label">
              Jam mulai
              <div className="relative mt-2">
                <Clock3 className="input-icon" />
                <input
                  className="input pl-11"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                />
              </div>
            </label>
            <button className="hero-search-button btn-primary self-end md:h-[50px]">
              <Search size={18} />
              Cari Lapangan
            </button>
          </form>
        </div>
      </section>
      <section className="section pt-36">
        <div className="container-app">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Pilihan favorit</p>
              <h2>Lapangan populer</h2>
              <p>Lapangan yang paling disukai komunitas futsal kami.</p>
            </div>
            <Link to="/lapangan" className="text-link">
              Lihat semua <ArrowRight size={17} />
            </Link>
          </div>
          {!isSupabaseConfigured && (
            <div className="setup-notice">
              Hubungkan Supabase untuk menampilkan data lapangan dari database.
            </div>
          )}
          <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-[430px]" />)
              : fields?.map((field) => (
                  <FieldCard key={field.id} field={field} />
                ))}
          </div>
          {!loading && !fields?.length && isSupabaseConfigured && (
            <EmptyState
              title="Belum ada lapangan"
              description="Jalankan seed SQL atau tambahkan lapangan melalui dashboard admin."
            />
          )}
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="container-app">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow justify-center">Kenapa kami</p>
            <h2 className="section-title">
              Semua yang Anda butuhkan untuk main tanpa ribet
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map(([Icon, title, desc, tone], index) => (
              <article
                key={title}
                className="advantage-card"
                data-tone={tone}
                style={{ "--delay": `${index * 90}ms` }}
              >
                <span className="advantage-glow" aria-hidden="true" />
                <span className="advantage-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="advantage-icon">
                  <Icon />
                </span>
                <h3 className="relative mt-6 font-extrabold text-slate-900">
                  {title}
                </h3>
                <p className="relative mt-2 text-sm leading-6 text-slate-500">
                  {desc}
                </p>
                <span className="advantage-line" aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="cara-booking" className="section scroll-mt-20">
        <div className="container-app grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Cara booking</p>
            <h2 className="section-title">
              Dari pilih jadwal sampai siap bertanding
            </h2>
            <p className="mt-4 max-w-xl text-slate-500">
              Selesaikan booking dalam hitungan menit. Status pesanan selalu
              dapat dipantau dari dashboard Anda.
            </p>
            <Link to="/lapangan" className="btn-primary mt-7">
              Mulai booking <ArrowRight size={18} />
            </Link>
          </div>
          <div className="booking-step-list">
            {steps.map(([num, title, desc, tone], index) => (
              <article
                key={num}
                className="booking-step"
                data-tone={tone}
                style={{ "--step-delay": `${index * 120}ms` }}
              >
                <span className="booking-step-shine" aria-hidden="true" />
                <span className="booking-step-number">{num}</span>
                <div className="relative flex-1">
                  <h3 className="font-extrabold text-slate-900">{title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{desc}</p>
                </div>
                <span className="booking-step-line" aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section bg-emerald-950 text-white">
        <div className="container-app">
          <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr]">
            <div>
              <p className="eyebrow-light">Fasilitas umum</p>
              <h2 className="mt-4 text-4xl font-black tracking-tight">
                Main nyaman, fasilitas lengkap
              </h2>
              <p className="mt-4 text-emerald-200">
                Setiap lapangan menampilkan fasilitas aktual sehingga Anda tahu
                apa yang akan didapatkan.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {facilities.map(([Icon, label]) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-2xl border border-emerald-800 bg-emerald-900/50 p-4"
                >
                  <Icon className="text-lime-400" />
                  <span className="font-bold">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="section bg-slate-50">
        <div className="container-app">
          <div className="text-center">
            <p className="eyebrow justify-center">Kata pelanggan</p>
            <h2 className="section-title">Dipercaya pemain futsal</h2>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[
              [
                "Rizky Pratama",
                "Proses booking-nya jelas dan jadwal langsung kelihatan. Tidak perlu chat berkali-kali.",
              ],
              [
                "Aulia Rahman",
                "Upload pembayaran mudah, status konfirmasi juga cepat berubah di dashboard.",
              ],
              [
                "Dimas Saputra",
                "Filter lapangannya membantu banget cari venue yang pas untuk tim kantor.",
              ],
            ].map(([name, text], index) => (
              <figure
                key={name}
                className="testimonial-card"
                style={{ "--testimonial-delay": `${index * 110}ms` }}
              >
                <span className="testimonial-quote" aria-hidden="true">
                  “
                </span>
                <div className="testimonial-stars" aria-label="Rating 5 dari 5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} size={17} fill="currentColor" />
                  ))}
                </div>
                <blockquote className="relative mt-5 leading-7 text-slate-600">
                  “{text}”
                </blockquote>
                <figcaption className="relative mt-6 flex items-center gap-3">
                  <span className="testimonial-avatar" aria-hidden="true">
                    {name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <span className="font-extrabold text-slate-900">
                    {name}
                    <span className="block text-xs font-normal text-slate-400">
                      Pelanggan FutsalBooking
                    </span>
                  </span>
                </figcaption>
                <span className="testimonial-line" aria-hidden="true" />
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section id="lokasi" className="section scroll-mt-20">
        <div className="container-app overflow-hidden rounded-[2rem] bg-lime-400 p-8 sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="font-bold uppercase tracking-widest text-emerald-900">
                Siap bermain?
              </p>
              <h2 className="mt-3 max-w-2xl text-4xl font-black tracking-tight text-emerald-950">
                Temukan lapangan terbaik di sekitar Tangerang.
              </h2>
              <p className="mt-3 text-emerald-900">
                Lokasi detail dan petunjuk tersedia pada halaman setiap
                lapangan.
              </p>
            </div>
            <Link to="/lapangan" className="btn-dark btn-lg">
              Jelajahi lapangan <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
