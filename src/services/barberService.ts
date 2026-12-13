import { supabase } from "./supabase";
import type { Service } from "../types/service";

const serviceOrder = { haircut: 0, beard: 1, haircutBeard: 2 };

export async function listServices(): Promise<Service[]> {
  const { data, error } = await supabase.from("services").select("id,price,duration_minutes").returns<Service[]>();
  if (error) throw error;
  return data.sort((first, second) => serviceOrder[first.id] - serviceOrder[second.id]);
}
