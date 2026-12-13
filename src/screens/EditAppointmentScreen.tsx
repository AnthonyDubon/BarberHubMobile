import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/StackNavigator";
import AppointmentSlots from "../components/AppointmentSlots";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { useTheme } from "../contexts/ThemeContext";
import { appointmentTime, isSlotConflict, listAppointments, updateAppointment } from "../services/appointmentService";
import type { Appointment } from "../types/appointment";

export default function EditAppointmentScreen({ route }: NativeStackScreenProps<RootStackParamList, "EditAppointment">) {
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const id = route.params.id;
  const userId = user?.id;
  const [appointment, setAppointment] = useState<Appointment>();
  const [loadedAt, setLoadedAt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [slot, setSlot] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState<"loadError" | "saveError" | "slotConflict" | "pickSlot">();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    listAppointments(userId)
      .then((items) => {
        if (active) {
          setAppointment(items.find((item) => item.id === id));
          setLoadedAt(Date.now());
        }
      })
      .catch(() => { if (active) setError("loadError"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, userId, retry]);

  async function save() {
    if (saving) return;
    if (!slot || Date.parse(slot) <= Date.now()) {
      setError("pickSlot");
      return;
    }
    setSaving(true);
    setError(undefined);
    try {
      await updateAppointment(id, "pending", { starts_at: slot });
      setAppointment((item) => item && { ...item, starts_at: slot });
      setSaved(true);
    } catch (reason) {
      setError(isSlotConflict(reason) ? "slotConflict" : "saveError");
      setSlot("");
      setRefresh((value) => value + 1);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
      {authLoading || (userId && loading) ? <ActivityIndicator color={colors.primary} /> :
        error === "loadError" ? (
          <Pressable accessibilityRole="button" onPress={() => { setLoading(true); setError(undefined); setRetry((value) => value + 1); }}>
            <Text style={{ color: colors.error }}>{t.loadError} {t.retry}</Text>
          </Pressable>
        ) : !userId || !appointment || appointment.id !== id || appointment.user_id !== userId ||
          appointment.status !== "pending" || Date.parse(appointment.starts_at) <= loadedAt ? (
          <Text style={{ color: colors.text }}>{t.cannotEdit}</Text>
        ) : (
          <>
            <Text style={{ color: colors.title, fontWeight: "bold", fontSize: 18 }}>{t[appointment.service_id]}</Text>
            <Text style={{ color: colors.text }}>{appointmentTime(appointment.starts_at, language, true)}</Text>
            {!saved && <>
              <AppointmentSlots service={appointment.service_id} editing={id} selected={slot}
                onSelect={(value) => { setSlot(value); setError(undefined); }} refresh={refresh} disabled={saving} />
              <Pressable accessibilityRole="button" disabled={saving} onPress={save}
                style={{ backgroundColor: colors.primary, padding: 15, borderRadius: 10, alignItems: "center" }}>
                {saving ? <ActivityIndicator color={colors.buttonText} /> :
                  <Text style={{ color: colors.buttonText, fontWeight: "bold" }}>{t.saveChanges}</Text>}
              </Pressable>
            </>}
            {error && <Text accessibilityLiveRegion="polite" style={{ color: colors.error }}>{t[error]}</Text>}
            {saved && <Text accessibilityLiveRegion="polite" style={{ color: colors.success }}>{t.updated}</Text>}
          </>
        )}
    </ScrollView>
  );
}
