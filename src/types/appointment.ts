import type { ServiceId } from "./service";

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type Appointment = {
  id: string;
  user_id: string;
  service_id: ServiceId;
  customer_name: string;
  phone: string;
  starts_at: string;
  status: AppointmentStatus;
};

export type NewAppointment = Pick<Appointment, "service_id" | "customer_name" | "phone" | "starts_at">;
