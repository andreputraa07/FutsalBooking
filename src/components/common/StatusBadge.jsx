import { BOOKING_STATUS, PAYMENT_STATUS } from "../../constants";

const tones = {
  pending_payment: "badge-yellow",
  waiting_confirmation: "badge-yellow",
  unpaid: "badge-slate",
  waiting_verification: "badge-yellow",
  confirmed: "badge-green",
  paid: "badge-green",
  completed: "badge-blue",
  cancelled: "badge-red",
  rejected: "badge-red",
  refunded: "badge-blue",
};

export function BookingStatusBadge({ status }) {
  return (
    <span className={`badge ${tones[status] || "badge-slate"}`}>
      {BOOKING_STATUS[status] || status || "-"}
    </span>
  );
}
export function PaymentStatusBadge({ status }) {
  return (
    <span className={`badge ${tones[status] || "badge-slate"}`}>
      {PAYMENT_STATUS[status] || status || "-"}
    </span>
  );
}
