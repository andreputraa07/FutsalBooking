import {
  BarChart3,
  CalendarClock,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Trophy,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const adminItems = [
  ["/admin", "Dashboard", LayoutDashboard],
  ["/admin/lapangan", "Lapangan", Trophy],
  ["/admin/jadwal", "Jadwal", CalendarClock],
  ["/admin/booking", "Booking", ClipboardList],
  ["/admin/pembayaran", "Pembayaran", CreditCard],
  ["/admin/pengguna", "Pengguna", UsersRound],
  ["/admin/laporan", "Laporan", BarChart3],
  ["/admin/pengaturan", "Pengaturan", Settings],
];
const customerItems = [
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/booking-saya", "Booking Saya", ClipboardList],
  ["/profil", "Profil", UserRound],
];

export default function Sidebar({ admin = false }) {
  const [open, setOpen] = useState(false);
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const items = admin ? adminItems : customerItems;
  const logout = async () => {
    await signOut();
    navigate("/");
  };
  return (
    <>
      <button
        className="fixed left-4 top-4 z-[60] icon-button bg-white shadow lg:hidden"
        onClick={() => setOpen(true)}
      >
        <Menu />
      </button>
      {open && (
        <button
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Tutup menu"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-emerald-950 text-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-20 items-center justify-between border-b border-emerald-800 px-6">
          <NavLink
            to="/"
            className="flex items-center gap-2 text-xl font-black"
          >
            <CalendarClock className="text-lime-400" />
            FutsalBooking
          </NavLink>
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {items.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              end={to === "/admin" || to === "/dashboard"}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-emerald-800 p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <span className="grid size-10 place-items-center rounded-full bg-emerald-800 font-bold">
              {profile?.full_name?.[0] || "U"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">
                {profile?.full_name || "Pengguna"}
              </p>
              <p className="text-xs text-emerald-300">
                {admin ? "Administrator" : "Customer"}
              </p>
            </div>
          </div>
          <button onClick={logout} className="sidebar-link w-full">
            <LogOut size={20} />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
