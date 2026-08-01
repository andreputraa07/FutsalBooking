export const BOOKING_STATUS = {
  pending_payment: "Menunggu Pembayaran",
  waiting_confirmation: "Menunggu Konfirmasi",
  confirmed: "Dikonfirmasi",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  rejected: "Ditolak",
};

export const PAYMENT_STATUS = {
  unpaid: "Belum Dibayar",
  waiting_verification: "Menunggu Verifikasi",
  paid: "Lunas",
  rejected: "Ditolak",
  refunded: "Dikembalikan",
};

export const ACTIVE_BOOKING_STATUSES = [
  "pending_payment",
  "waiting_confirmation",
  "confirmed",
];
export const FIELD_TYPES = [
  "Sintetis",
  "Vinyl",
  "Rumput buatan",
  "Indoor",
  "Outdoor",
];
export const PAYMENT_METHODS = [
  { value: "bank_transfer", label: "Transfer Bank" },
  { value: "qris", label: "QRIS" },
];
export const DAYS = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];
export const MAX_PAYMENT_FILE_SIZE = 5 * 1024 * 1024;
export const PAYMENT_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];
