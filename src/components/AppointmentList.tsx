import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { useTheme } from "../contexts/ThemeContext";
import { appointmentTime, isAdmin, listAppointments, updateAppointment } from "../services/appointmentService";
import type { Appointment, AppointmentStatus } from "../types/appointment";

type Props = { admin?: boolean; onEdit?: (id: string) => void };

export default function AppointmentList({ admin = false, onEdit }: Props) {
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();
  const { colors } = useTheme();
  const userId = user?.id;
  const [result, setResult] = useState<{ userId: string; appointments: Appointment[]; loadedAt: number; refresh: number }>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [cancelId, setCancelId] = useState<string>();
  const [message, setMessage] = useState<"loadError" | "accessDenied">();
  const [actionMessage, setActionMessage] = useState<"updated" | "saveError">();
  const [refresh, setRefresh] = useState(0);

  useFocusEffect(useCallback(() => {
    if (!userId) return;
    let active = true;
    setLoading(true);
    setMessage(undefined);
    setCancelId(undefined);
    async function load(id: string) {
      try {
        if (admin && !(await isAdmin())) {
          if (active) setMessage("accessDenied");
          return;
        }
        const appointments = await listAppointments(admin ? undefined : id);
        if (active) setResult({ userId: id, appointments, loadedAt: Date.now(), refresh });
      } catch {
        if (active) setMessage("loadError");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load(userId);
    return () => { active = false; };
  }, [userId, admin, refresh]));

  async function change(appointment: Appointment, status: AppointmentStatus) {
    if (busy) return;
    setBusy(true);
    setActionMessage(undefined);
    try {
      await updateAppointment(appointment.id, appointment.status, { status });
      setActionMessage("updated");
    } catch {
      setActionMessage("saveError");
    } finally {
      setCancelId(undefined);
      setBusy(false);
      setRefresh((value) => value + 1);
    }
  }

  const button = (label: string, action: () => void) => (
    <Pressable accessibilityRole="button" disabled={busy} onPress={action}
      style={{ borderRadius: 8, padding: 10, backgroundColor: colors.primary }}>
      <Text style={{ color: colors.buttonText, fontWeight: "bold" }}>{label}</Text>
    </Pressable>
  );

  if (!authLoading && !userId) return <Text style={{ padding: 20, color: colors.text }}>{t.signIn}</Text>;
  if (loading || authLoading || busy) return <ActivityIndicator style={{ padding: 20 }} color={colors.primary} />;
  if (message) return (
    <View style={{ padding: 20, alignItems: "flex-start", gap: 10 }}>
      <Text style={{ color: colors.error }}>{t[message]}</Text>
      {button(t.retry, () => setRefresh((value) => value + 1))}
    </View>
  );

  return (
    <FlatList
      contentContainerStyle={{ padding: 20, gap: 12 }}
      data={result?.userId === userId && result?.refresh === refresh ? result?.appointments : []}
      keyExtractor={(appointment) => appointment.id}
      ListHeaderComponent={actionMessage ? <Text accessibilityLiveRegion="polite"
        style={{ color: actionMessage === "updated" ? colors.success : colors.error }}>{t[actionMessage]}</Text> : undefined}
      ListEmptyComponent={<Text style={{ color: colors.secondaryText }}>{t.noAppointments}</Text>}
      renderItem={({ item }) => (
        <View style={{ padding: 16, gap: 8, borderRadius: 12, backgroundColor: colors.card }}>
          <Text style={{ color: colors.title, fontWeight: "bold", fontSize: 17 }}>{t[item.service_id]}</Text>
          <Text style={{ color: colors.text }}>{appointmentTime(item.starts_at, language, true)}</Text>
          <Text style={{ color: colors.secondaryText }}>{t[item.status]}</Text>
          {admin && <Text style={{ color: colors.text }}>{item.customer_name} · {item.phone}</Text>}
          {cancelId === item.id ? (
            <>
              <Text style={{ color: colors.text }}>{t.confirmCancellation}</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {button(t.yesCancel, () => change(item, "cancelled"))}
                {button(t.keepAppointment, () => setCancelId(undefined))}
              </View>
            </>
          ) : (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {!admin && item.status === "pending" && Date.parse(item.starts_at) > (result?.loadedAt ?? 0) &&
                button(t.editAppointment, () => onEdit?.(item.id))}
              {admin && item.status === "pending" && button(t.confirmAppointment, () => change(item, "confirmed"))}
              {admin && item.status === "confirmed" && button(t.completeAppointment, () => change(item, "completed"))}
              {(item.status === "pending" || item.status === "confirmed") &&
                button(t.cancelAppointment, () => setCancelId(item.id))}
            </View>
          )}
        </View>
      )}
    />
  );
}
