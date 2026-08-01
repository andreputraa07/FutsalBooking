import { MAX_PAYMENT_FILE_SIZE, PAYMENT_FILE_TYPES } from "../constants";

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const validatePassword = (password) => password?.length >= 8;

export const validatePaymentFile = (file) => {
  if (!file) return "Pilih file bukti pembayaran.";
  if (!PAYMENT_FILE_TYPES.includes(file.type))
    return "Format file harus JPG, JPEG, PNG, atau PDF.";
  if (file.size > MAX_PAYMENT_FILE_SIZE) return "Ukuran file maksimal 5 MB.";
  return null;
};

export const slugify = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
