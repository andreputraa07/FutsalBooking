import { ACTIVE_BOOKING_STATUSES } from "../constants";

export const timeToMinutes = (time) => {
  const [hours, minutes] = time.slice(0, 5).split(":").map(Number);
  return hours * 60 + minutes;
};

export const hasScheduleConflict = (startTime, endTime, bookings = []) =>
  bookings.some(
    (booking) =>
      ACTIVE_BOOKING_STATUSES.includes(booking.booking_status) &&
      timeToMinutes(startTime) < timeToMinutes(booking.end_time) &&
      timeToMinutes(endTime) > timeToMinutes(booking.start_time),
  );

export const createTimeSlots = (openTime, closeTime, slotMinutes = 60) => {
  if (!openTime || !closeTime) return [];
  const slots = [];
  for (
    let cursor = timeToMinutes(openTime);
    cursor + slotMinutes <= timeToMinutes(closeTime);
    cursor += slotMinutes
  ) {
    slots.push(
      `${String(Math.floor(cursor / 60)).padStart(2, "0")}:${String(cursor % 60).padStart(2, "0")}`,
    );
  }
  return slots;
};
