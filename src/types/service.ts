export type ServiceId = "haircut" | "beard" | "haircutBeard";

export type Service = {
  id: ServiceId;
  price: number;
  duration_minutes: number;
};
