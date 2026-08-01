import { requireSupabase } from "./supabaseClient";
import { validatePaymentFile } from "../utils/validation";

export const paymentService = {
  async settings() {
    const { data, error } = await requireSupabase()
      .from("app_settings")
      .select("key,value");
    if (error) throw error;
    return Object.fromEntries(
      (data || []).map((item) => [item.key, item.value]),
    );
  },
  async upload({ file, booking, userId, method }) {
    const validationError = validatePaymentFile(file);
    if (validationError) throw new Error(validationError);
    const db = requireSupabase();
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const path = `${userId}/${booking.id}/${safeName}`;
    const { error: uploadError } = await db.storage
      .from("payment-proofs")
      .upload(path, file, { upsert: false });
    if (uploadError) throw uploadError;
    const { data, error } = await db
      .from("payments")
      .insert({
        booking_id: booking.id,
        user_id: userId,
        amount: booking.total_price,
        payment_method: method,
        payment_proof_url: path,
        status: "waiting_verification",
      })
      .select()
      .single();
    if (error) throw error;
    const { error: bookingError } = await db
      .from("bookings")
      .update({
        booking_status: "waiting_confirmation",
        payment_status: "waiting_verification",
        payment_method: method,
      })
      .eq("id", booking.id);
    if (bookingError) throw bookingError;
    return data;
  },
  async signedProofUrl(path) {
    if (!path) return null;
    const { data, error } = await requireSupabase()
      .storage.from("payment-proofs")
      .createSignedUrl(path, 900);
    if (error) throw error;
    return data.signedUrl;
  },
};
