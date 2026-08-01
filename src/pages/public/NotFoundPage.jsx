import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-5 text-center">
      <div>
        <p className="text-8xl font-black text-lime-500">404</p>
        <h1 className="mt-4 text-3xl font-black">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-slate-500">
          Alamat yang Anda buka tidak tersedia.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
