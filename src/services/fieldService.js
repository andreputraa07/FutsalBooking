import { requireSupabase } from "./supabaseClient";

const fieldSelect = `*, field_images(*), field_facilities(facilities(*)), operating_hours(*)`;

export const fieldService = {
  async list({
    search = "",
    type = "",
    availability = "active",
    sort = "price_asc",
  } = {}) {
    let query = requireSupabase().from("fields").select(fieldSelect);
    if (availability === "active") query = query.eq("is_active", true);
    if (availability === "inactive") query = query.eq("is_active", false);
    if (search) query = query.ilike("name", `%${search}%`);
    if (type) query = query.eq("field_type", type);
    query = query.order("price_per_hour", { ascending: sort !== "price_desc" });
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },
  async popular(limit = 3) {
    const { data, error } = await requireSupabase()
      .from("fields")
      .select(fieldSelect)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data || [];
  },
  async getBySlug(slug) {
    const { data, error } = await requireSupabase()
      .from("fields")
      .select(fieldSelect)
      .eq("slug", slug)
      .single();
    if (error) throw error;
    return data;
  },
  async getById(id) {
    const { data, error } = await requireSupabase()
      .from("fields")
      .select(fieldSelect)
      .eq("id", id)
      .single();
    if (error) throw error;
    return data;
  },
  async getAvailability(fieldId, bookingDate) {
    const db = requireSupabase();
    const [bookings, blocked] = await Promise.all([
      db
        .from("bookings")
        .select("id,start_time,end_time,booking_status")
        .eq("field_id", fieldId)
        .eq("booking_date", bookingDate)
        .in("booking_status", [
          "pending_payment",
          "waiting_confirmation",
          "confirmed",
        ]),
      db
        .from("blocked_schedules")
        .select("*")
        .eq("field_id", fieldId)
        .eq("blocked_date", bookingDate),
    ]);
    if (bookings.error) throw bookings.error;
    if (blocked.error) throw blocked.error;
    return { bookings: bookings.data || [], blocked: blocked.data || [] };
  },
};
