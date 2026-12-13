import { supabase } from "./supabase";
import type { Appointment, AppointmentStatus, NewAppointment } from "../types/appointment";
import type { ServiceId } from "../types/service";

const zone = "America/Tegucigalpa";

export function bookingDays() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const today = ["year", "month", "day"].map((part) => parts.find(({ type }) => type === part)?.value).join("-");
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
}

export function appointmentTime(value: string, language: string, withDate = false) {
  return new Intl.DateTimeFormat(language, {
    timeZone: zone, hour: "2-digit", minute: "2-digit",
    ...(withDate ? { month: "short", day: "numeric", year: "numeric" } : {}),
  }).format(new Date(value));
}

export async function isAdmin() {
  const { data, error } = await supabase.rpc("is_barber_admin").returns<boolean>();
  if (error) throw error;
  return data === true;
}

export async function listAppointments(userId?: string): Promise<Appointment[]> {
  let query = supabase.from("appointments")
    .select("id,user_id,service_id,customer_name,phone,starts_at,status");
  if (userId) query = query.eq("user_id", userId);
  const { data, error } = await query.order("starts_at").returns<Appointment[]>();
  if (error) throw error;
  return data;
}

export async function availableSlots(day: string, service: ServiceId, editing?: string) {
  const { data, error } = await supabase.rpc("available_slots", { day, service, editing: editing ?? null });
  if (error) throw error;
  const slots: unknown = data;
  if (!Array.isArray(slots)) throw new Error("Respuesta inválida de horarios");
  return slots.map((slot: unknown) => {
    if (typeof slot !== "object" || slot === null || !("starts_at" in slot) || typeof slot.starts_at !== "string") {
      throw new Error("Horario inválido");
    }
    return slot.starts_at;
  });
}

export async function createAppointment(appointment: NewAppointment) {
  const { error } = await supabase.from("appointments").insert(appointment);
  if (error) throw error;
}

export async function updateAppointment(
  id: string,
  currentStatus: AppointmentStatus,
  change: { starts_at: string } | { status: AppointmentStatus },
) {
  const { error } = await supabase.from("appointments").update(change)
    .eq("id", id).eq("status", currentStatus).select("id").single();
  if (error) throw error;
}

export function isSlotConflict(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23P01";
}
