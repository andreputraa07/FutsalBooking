import { CalendarCheck2, LogOut, Menu, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const navItems = [
  { to: "/", label: "Beranda" },
  { to: "/lapangan", label: "Lapangan" },
  { to: "/#cara-booking", label: "Cara Booking" },
  { to: "/#lokasi", label: "Lokasi" },
];
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, profile, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const logout = async () => {
    await signOut();
    navigate("/");
    setOpen(false);
  };
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="container-app flex h-18 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-emerald-950">
          <span className="grid size-10 place-items-center rounded-xl bg-emerald-900 text-lime-400">
            <CalendarCheck2 />
          </span>
          <span className="text-xl font-black tracking-tight">
            Futsal<span className="text-lime-600">Booking</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) =>
            item.to.includes("#") ? (
              <a key={item.to} href={item.to} className="nav-link">
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "nav-link-active" : ""}`
                }
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link
                to={isAdmin ? "/admin" : "/dashboard"}
                className="btn-secondary"
              >
                <UserRound size={17} />
                {profile?.full_name?.split(" ")[0] || "Akun"}
              </Link>
              <button onClick={logout} className="icon-button" title="Logout">
                <LogOut size={19} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">
                Masuk
              </Link>
              <Link to="/register" className="btn-primary">
                Daftar
              </Link>
            </>
          )}
        </div>
        <button
          className="icon-button lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t bg-white px-4 py-5 lg:hidden">
          <nav className="container-app flex flex-col gap-2">
            {navItems.map((item) =>
              item.to.includes("#") ? (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={() => setOpen(false)}
                  className="mobile-link"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="mobile-link"
                >
                  {item.label}
                </Link>
              ),
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {user ? (
                <>
                  <Link
                    className="btn-primary justify-center"
                    to={isAdmin ? "/admin" : "/dashboard"}
                  >
                    Dashboard
                  </Link>
                  <button className="btn-secondary" onClick={logout}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link className="btn-secondary justify-center" to="/login">
                    Masuk
                  </Link>
                  <Link className="btn-primary justify-center" to="/register">
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
