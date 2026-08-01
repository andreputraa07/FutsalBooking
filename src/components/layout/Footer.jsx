import { AtSign, CalendarCheck2, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer className="bg-emerald-950 text-emerald-50">
      <div className="container-app grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-xl font-black">
            <CalendarCheck2 className="text-lime-400" />
            FutsalBooking
          </div>
          <p className="mt-4 text-sm leading-6 text-emerald-200">
            Cara praktis menemukan dan memesan lapangan futsal terbaik di
            sekitar Anda.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-white">Navigasi</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-emerald-200">
            <Link to="/lapangan">Daftar lapangan</Link>
            <Link to="/login">Masuk akun</Link>
            <Link to="/register">Daftar sekarang</Link>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-white">Bantuan</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-emerald-200">
            <a href="#cara-booking">Cara booking</a>
            <a href="mailto:bantuan@futsalbooking.id">Kebijakan pembatalan</a>
            <a href="mailto:bantuan@futsalbooking.id">Syarat & ketentuan</a>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-white">Hubungi kami</h3>
          <div className="mt-4 space-y-3 text-sm text-emerald-200">
            <p className="flex gap-2">
              <MapPin size={17} />
              Tangerang, Banten
            </p>
            <p className="flex gap-2">
              <Phone size={17} />
              +62 812-3456-7890
            </p>
            <p className="flex gap-2">
              <Mail size={17} />
              bantuan@futsalbooking.id
            </p>
            <p className="flex gap-2">
              <AtSign size={17} />
              @futsalbooking
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-emerald-800">
        <div className="container-app py-5 text-center text-xs text-emerald-300">
          © {new Date().getFullYear()} FutsalBooking. Dibuat untuk permainan
          yang lebih mudah.
        </div>
      </div>
    </footer>
  );
}
