import { requireSupabase } from "./supabaseClient";

export const adminService = {
  async dashboard() {
    const { data, error } = await requireSupabase().rpc(
      "get_admin_dashboard_stats",
    );
    if (error) throw error;
    return data;
  },
  async list(table, { page = 1, pageSize = 20, order = "created_at" } = {}) {
    const from = (page - 1) * pageSize;
    const { data, error, count } = await requireSupabase()
      .from(table)
      .select("*", { count: "exact" })
      .order(order, { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    return { data: data || [], count: count || 0 };
  },
  async bookings() {
    const { data, error } = await requireSupabase()
      .from("bookings")
      .select(
        "*, fields(name), profiles!bookings_user_id_fkey(full_name,email), payments(*)",
      )
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  },
  async saveField(field) {
    const db = requireSupabase();
    const { id, ...values } = field;
    const query = id
      ? db.from("fields").update(values).eq("id", id)
      : db.from("fields").insert(values);
    const { data, error } = await query.select().single();
    if (error) throw error;
    return data;
  },
  async deleteField(id) {
    const { error } = await requireSupabase()
      .from("fields")
      .delete()
      .eq("id", id);
    if (error) throw error;
  },
  async verifyPayment(paymentId, approved, reason = "", notes = "") {
    const { data, error } = await requireSupabase().rpc("verify_payment", {
      p_payment_id: paymentId,
      p_approved: approved,
      p_rejection_reason: reason || null,
      p_admin_notes: notes || null,
    });
    if (error) throw error;
    return data;
  },
  async report(startDate, endDate) {
    const { data, error } = await requireSupabase().rpc("get_revenue_report", {
      p_start_date: startDate,
      p_end_date: endDate,
    });
    if (error) throw error;
    return data || [];
  },
  async fields() {
    const { data, error } = await requireSupabase()
      .from("fields")
      .select("*, field_images(*), field_facilities(facility_id)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  },
  async facilities() {
    const { data, error } = await requireSupabase()
      .from("facilities")
      .select("*")
      .order("name");
    if (error) throw error;
    return data || [];
  },
  async saveFieldWithRelations(field, files = []) {
    const db = requireSupabase();
    const { id, facilityIds = [], ...values } = field;
    const query = id
      ? db.from("fields").update(values).eq("id", id)
      : db.from("fields").insert(values);
    const { data: saved, error } = await query.select().single();
    if (error) throw error;
    await db.from("field_facilities").delete().eq("field_id", saved.id);
    if (facilityIds.length) {
      const { error: relationError } = await db.from("field_facilities").insert(
        facilityIds.map((facilityId) => ({
          field_id: saved.id,
          facility_id: facilityId,
        })),
      );
      if (relationError) throw relationError;
    }
    for (const [index, file] of [...files].entries()) {
      const path = `${saved.id}/${Date.now()}-${index}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
      const { error: uploadError } = await db.storage
        .from("field-images")
        .upload(path, file);
      if (uploadError) throw uploadError;
      const { data: publicData } = db.storage
        .from("field-images")
        .getPublicUrl(path);
      const { error: imageError } = await db.from("field_images").insert({
        field_id: saved.id,
        image_url: publicData.publicUrl,
        is_primary: !saved.main_image_url && index === 0,
        sort_order: index,
      });
      if (imageError) throw imageError;
      if (!saved.main_image_url && index === 0)
        await db
          .from("fields")
          .update({ main_image_url: publicData.publicUrl })
          .eq("id", saved.id);
    }
    return saved;
  },
  async setPrimaryImage(fieldId, imageId, imageUrl) {
    const db = requireSupabase();
    const { error: resetError } = await db
      .from("field_images")
      .update({ is_primary: false })
      .eq("field_id", fieldId);
    if (resetError) throw resetError;
    const { error: imageError } = await db
      .from("field_images")
      .update({ is_primary: true })
      .eq("id", imageId);
    if (imageError) throw imageError;
    const { error: fieldError } = await db
      .from("fields")
      .update({ main_image_url: imageUrl })
      .eq("id", fieldId);
    if (fieldError) throw fieldError;
  },
  async schedules(fieldId) {
    const db = requireSupabase();
    const [hours, blocks] = await Promise.all([
      db
        .from("operating_hours")
        .select("*")
        .eq("field_id", fieldId)
        .order("day_of_week"),
      db
        .from("blocked_schedules")
        .select("*")
        .eq("field_id", fieldId)
        .order("blocked_date", { ascending: false }),
    ]);
    if (hours.error) throw hours.error;
    if (blocks.error) throw blocks.error;
    return { hours: hours.data || [], blocks: blocks.data || [] };
  },
  async saveHours(fieldId, hours) {
    const { error } = await requireSupabase()
      .from("operating_hours")
      .upsert(
        hours.map((item) => ({ ...item, field_id: fieldId })),
        { onConflict: "field_id,day_of_week" },
      );
    if (error) throw error;
  },
  async createBlock(values) {
    const { data, error } = await requireSupabase()
      .from("blocked_schedules")
      .insert(values)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async deleteBlock(id) {
    const { error } = await requireSupabase()
      .from("blocked_schedules")
      .delete()
      .eq("id", id);
    if (error) throw error;
  },
  async updateBooking(id, values) {
    const { data, error } = await requireSupabase()
      .from("bookings")
      .update(values)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async payments() {
    const { data, error } = await requireSupabase()
      .from("payments")
      .select(
        "*, bookings(booking_code,total_price,booking_status,payment_status,fields(name)), profiles!payments_user_id_fkey(full_name,email)",
      )
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  },
  async users() {
    const { data, error } = await requireSupabase()
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  },
  async updateUser(id, values) {
    const { data, error } = await requireSupabase()
      .from("profiles")
      .update(values)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async getSettings() {
    const { data, error } = await requireSupabase()
      .from("app_settings")
      .select("*");
    if (error) throw error;
    return Object.fromEntries(
      (data || []).map((item) => [item.key, item.value]),
    );
  },
  async saveSettings(settings) {
    const rows = Object.entries(settings).map(([key, value]) => ({
      key,
      value,
    }));
    const { error } = await requireSupabase().from("app_settings").upsert(rows);
    if (error) throw error;
  },
};
