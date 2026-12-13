import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import { appointmentTime, availableSlots, bookingDays } from "../services/appointmentService";
import type { ServiceId } from "../types/service";

type Props = {
  service: ServiceId;
  editing?: string;
  selected: string;
  onSelect: (slot: string) => void;
  refresh: number;
  disabled: boolean;
};

export default function AppointmentSlots({ service, editing, selected, onSelect, refresh, disabled }: Props) {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const days = bookingDays();
  const [selectedDay, setSelectedDay] = useState(days[0]);
  const day = days.includes(selectedDay) ? selectedDay : days[0];
  const [result, setResult] = useState<{ request: string; slots: string[] | null }>();
  const [retry, setRetry] = useState(0);
  const request = [day, service, editing, refresh, retry].join("/");
  const loading = result?.request !== request;
  const slots = result?.slots;

  useEffect(() => {
    let active = true;
    availableSlots(day, service, editing)
      .then((slots) => { if (active) setResult({ request, slots }); })
      .catch(() => { if (active) setResult({ request, slots: null }); });
    return () => { active = false; };
  }, [day, service, editing, request]);

  const chip = (label: string, active: boolean, onPress: () => void) => (
    <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: active }}
      disabled={disabled} onPress={onPress}
      style={{ padding: 10, borderRadius: 8, backgroundColor: active ? colors.primary : colors.card }}>
      <Text style={{ color: active ? colors.buttonText : colors.text }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ gap: 10, marginBottom: 16 }}>
      <Text style={{ color: colors.title, fontWeight: "bold" }}>{t.appointmentDate}</Text>
      <ScrollView horizontal contentContainerStyle={{ gap: 8 }} showsHorizontalScrollIndicator={false}>
        {days.map((date) => chip(
          new Intl.DateTimeFormat(language, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(date)),
          day === date,
          () => { setSelectedDay(date); onSelect(""); },
        ))}
      </ScrollView>
      <Text style={{ color: colors.title, fontWeight: "bold" }}>{t.availableTimes}</Text>
      {loading ? <ActivityIndicator color={colors.primary} /> : slots === null ? (
        <Pressable accessibilityRole="button" onPress={() => { onSelect(""); setRetry(retry + 1); }}>
          <Text style={{ color: colors.error }}>{t.loadError} {t.retry}</Text>
        </Pressable>
      ) : slots?.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {slots.map((slot) => chip(appointmentTime(slot, language), slot === selected, () => onSelect(slot)))}
        </View>
      ) : <Text style={{ color: colors.secondaryText }}>{t.noSlots}</Text>}
    </View>
  );
}
