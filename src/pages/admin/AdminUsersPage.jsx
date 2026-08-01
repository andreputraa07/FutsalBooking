import { Search, ShieldCheck, UserRoundCheck, UserRoundX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useToast } from "../../contexts/ToastContext";
import { adminService } from "../../services/adminService";
import { formatShortDate } from "../../utils/date";

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const load = () =>
    adminService
      .users()
      .then(setUsers)
      .catch((e) => showToast(e.message, "error"));
  useEffect(() => {
    load();
  }, []);
  const update = async (user, values) => {
    try {
      await adminService.updateUser(user.id, values);
      showToast("Data pengguna diperbarui.");
      load();
    } catch (e) {
      showToast(e.message, "error");
    }
  };
  const visible = useMemo(
    () =>
      users.filter((user) =>
        `${user.full_name} ${user.email} ${user.phone}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [users, search],
  );
  return (
    <div>
      <p className="eyebrow">Akses pengguna</p>
      <h1 className="page-title">Pengguna</h1>
      <p className="page-subtitle">Kelola status akun dan role pengguna.</p>
      <label className="relative mt-7 block max-w-md">
        <Search className="input-icon" />
        <input
          className="input pl-11"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, atau WhatsApp"
        />
      </label>
      <div className="mt-6 overflow-x-auto rounded-3xl border bg-white">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Pengguna</th>
              <th>WhatsApp</th>
              <th>Role</th>
              <th>Status</th>
              <th>Terdaftar</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.full_name || "Tanpa nama"}</strong>
                  <small>{user.email}</small>
                </td>
                <td>{user.phone || "-"}</td>
                <td>
                  <select
                    className="input min-w-32 py-2"
                    value={user.role}
                    onChange={(e) => update(user, { role: e.target.value })}
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>
                  <span
                    className={`badge ${user.is_active ? "badge-green" : "badge-red"}`}
                  >
                    {user.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
                <td>{formatShortDate(user.created_at)}</td>
                <td>
                  <button
                    className={
                      user.is_active
                        ? "btn-danger btn-sm"
                        : "btn-primary btn-sm"
                    }
                    onClick={() => update(user, { is_active: !user.is_active })}
                  >
                    {user.is_active ? (
                      <UserRoundX size={16} />
                    ) : (
                      <UserRoundCheck size={16} />
                    )}{" "}
                    {user.is_active ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
        <ShieldCheck className="shrink-0" />
        <p>
          Perubahan role berdampak langsung pada akses dashboard. Hindari
          menonaktifkan akun admin yang sedang digunakan.
        </p>
      </div>
    </div>
  );
}
