import { Ban, CalendarClock, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { DAYS } from "../../constants";
import { useToast } from "../../contexts/ToastContext";
import { adminService } from "../../services/adminService";
import { formatDate, todayJakarta } from "../../utils/date";

const defaultHours = DAYS.map((_, day_of_week) => ({
  day_of_week,
  open_time: "08:00",
  close_time: "23:00",
  is_closed: false,
  slot_duration: 60,
}));
export default function AdminSchedulesPage() {
  const { showToast } = useToast();
  const [fields, setFields] = useState([]);
  const [fieldId, setFieldId] = useState("");
  const [hours, setHours] = useState(defaultHours);
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [block, setBlock] = useState({
    blocked_date: todayJakarta(),
    start_time: "08:00",
    end_time: "09:00",
    reason: "",
    is_full_day: false,
  });
  useEffect(() => {
    adminService
      .fields()
      .then((data) => {
        setFields(data);
        if (data[0]) setFieldId(data[0].id);
      })
      .catch((e) => showToast(e.message, "error"));
  }, []);
  useEffect(() => {
    if (!fieldId) return;
    setLoading(true);
    adminService
      .schedules(fieldId)
      .then((data) => {
        setHours(
          defaultHours.map((defaultItem) => ({
            ...defaultItem,
            ...data.hours.find(
              (item) => item.day_of_week === defaultItem.day_of_week,
            ),
          })),
        );
        setBlocks(data.blocks);
      })
      .catch((e) => showToast(e.message, "error"))
      .finally(() => setLoading(false));
  }, [fieldId]);
  const updateHour = (index, key, value) =>
    setHours(
      hours.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  const saveHours = async () => {
    setLoading(true);
    try {
      await adminService.saveHours(
        fieldId,
        hours.map(({ id: _id, created_at: _createdAt, ...item }) => item),
      );
      showToast("Jam operasional berhasil disimpan.");
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };
  const addBlock = async (e) => {
    e.preventDefault();
    if (!block.is_full_day && block.start_time >= block.end_time) {
      showToast("Jam selesai harus setelah jam mulai.", "error");
      return;
    }
    try {
      const saved = await adminService.createBlock({
        ...block,
        field_id: fieldId,
        start_time: block.is_full_day ? null : block.start_time,
        end_time: block.is_full_day ? null : block.end_time,
      });
      setBlocks([saved, ...blocks]);
      showToast("Jadwal berhasil diblokir.");
    } catch (err) {
      showToast(err.message, "error");
    }
  };
  const remove = async (id) => {
    try {
      await adminService.deleteBlock(id);
      setBlocks(blocks.filter((item) => item.id !== id));
      showToast("Blok jadwal dihapus.");
    } catch (e) {
      showToast(e.message, "error");
    }
  };
  return (
    <div>
      <p className="eyebrow">Ketersediaan venue</p>
      <h1 className="page-title">Kelola Jadwal</h1>
      <p className="page-subtitle">
        Atur jam operasional, durasi slot, dan waktu yang tidak tersedia.
      </p>
      <label className="form-label mt-7 block max-w-sm">
        Lapangan
        <select
          className="input mt-2"
          value={fieldId}
          onChange={(e) => setFieldId(e.target.value)}
        >
          {fields.map((field) => (
            <option key={field.id} value={field.id}>
              {field.name}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-7 grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b p-5">
            <h2 className="flex gap-2 text-lg font-extrabold">
              <CalendarClock className="text-emerald-700" />
              Jam operasional
            </h2>
            <button
              className="btn-primary btn-sm"
              onClick={saveHours}
              disabled={loading}
            >
              <Save size={16} />
              Simpan
            </button>
          </div>
          <div>
            {hours.map((item, index) => (
              <div
                key={item.day_of_week}
                className="grid items-center gap-3 border-b p-4 last:border-0 sm:grid-cols-[110px_1fr_1fr_auto]"
              >
                <p className="font-bold">{DAYS[item.day_of_week]}</p>
                <input
                  className="input"
                  type="time"
                  disabled={item.is_closed}
                  value={item.open_time?.slice(0, 5)}
                  onChange={(e) =>
                    updateHour(index, "open_time", e.target.value)
                  }
                />
                <input
                  className="input"
                  type="time"
                  disabled={item.is_closed}
                  value={item.close_time?.slice(0, 5)}
                  onChange={(e) =>
                    updateHour(index, "close_time", e.target.value)
                  }
                />
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={item.is_closed}
                    onChange={(e) =>
                      updateHour(index, "is_closed", e.target.checked)
                    }
                    className="accent-emerald-700"
                  />
                  Tutup
                </label>
              </div>
            ))}
          </div>
        </section>
        <div className="space-y-6">
          <form onSubmit={addBlock} className="card p-5">
            <h2 className="flex gap-2 text-lg font-extrabold">
              <Ban className="text-red-500" />
              Blok jadwal
            </h2>
            <label className="form-label mt-5 block">
              Tanggal
              <input
                className="input mt-2"
                type="date"
                min={todayJakarta()}
                value={block.blocked_date}
                onChange={(e) =>
                  setBlock({ ...block, blocked_date: e.target.value })
                }
              />
            </label>
            <label className="mt-4 flex gap-2 text-sm font-bold">
              <input
                type="checkbox"
                checked={block.is_full_day}
                onChange={(e) =>
                  setBlock({ ...block, is_full_day: e.target.checked })
                }
              />
              Blokir sepanjang hari
            </label>
            {!block.is_full_day && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <label className="form-label">
                  Mulai
                  <input
                    className="input mt-2"
                    type="time"
                    value={block.start_time}
                    onChange={(e) =>
                      setBlock({ ...block, start_time: e.target.value })
                    }
                  />
                </label>
                <label className="form-label">
                  Selesai
                  <input
                    className="input mt-2"
                    type="time"
                    value={block.end_time}
                    onChange={(e) =>
                      setBlock({ ...block, end_time: e.target.value })
                    }
                  />
                </label>
              </div>
            )}
            <label className="form-label mt-4 block">
              Alasan
              <input
                className="input mt-2"
                value={block.reason}
                onChange={(e) => setBlock({ ...block, reason: e.target.value })}
                placeholder="Perawatan lapangan"
              />
            </label>
            <button className="btn-danger mt-5 w-full justify-center">
              Blokir jadwal
            </button>
          </form>
          <section className="card overflow-hidden">
            <div className="border-b p-5">
              <h2 className="font-extrabold">Jadwal diblokir</h2>
            </div>
            {blocks.length ? (
              blocks.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 border-b p-4 last:border-0"
                >
                  <div>
                    <p className="text-sm font-bold">
                      {formatDate(item.blocked_date)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {item.is_full_day
                        ? "Seharian"
                        : `${item.start_time?.slice(0, 5)}–${item.end_time?.slice(0, 5)}`}{" "}
                      • {item.reason || "Tanpa alasan"}
                    </p>
                  </div>
                  <button
                    className="icon-button text-red-500"
                    onClick={() => remove(item.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))
            ) : (
              <p className="p-6 text-center text-sm text-slate-400">
                Belum ada jadwal yang diblokir.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
