import { requireSupabase } from "./supabaseClient";

const bookingSelect = `*, fields(name,slug,location,main_image_url,field_type), payments(*)`;

export const bookingService = {
  async create(payload) {
    const { data, error } = await requireSupabase().rpc("create_booking", {
      p_field_id: payload.fieldId,
      p_booking_date: payload.bookingDate,
      p_start_time: payload.startTime,
      p_duration: payload.duration,
      p_payment_method: payload.paymentMethod,
      p_notes: payload.notes || null,
    });
    if (error) throw error;
    return data;
  },
  async mine(status) {
    let query = requireSupabase()
      .from("bookings")
      .select(bookingSelect)
      .order("created_at", { ascending: false });
    if (status) query = query.eq("booking_status", status);
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },
  async get(id) {
    const { data, error } = await requireSupabase()
      .from("bookings")
      .select(
        `${bookingSelect}, profiles!bookings_user_id_fkey(full_name,email,phone), booking_status_logs(*)`,
      )
      .eq("id", id)
      .single();
    if (error) throw error;
    return data;
  },
  async cancel(id, reason) {
    const { data, error } = await requireSupabase()
      .from("bookings")
      .update({ booking_status: "cancelled", cancellation_reason: reason })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
