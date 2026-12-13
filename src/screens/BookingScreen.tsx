import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import CustomInput from "../components/CustomInput";
import AppointmentSlots from "../components/AppointmentSlots";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import type { RootTabParamList } from "../navigation/TabNavigator";
import { createAppointment, isSlotConflict } from "../services/appointmentService";

type BookingProps = BottomTabScreenProps<RootTabParamList, "Booking">;

export default function BookingScreen(props: BookingProps) {
  const { user } = useAuth();
  return <BookingForm key={user?.id ?? "guest"} {...props} />;
}

function BookingForm({ route, navigation }: BookingProps) {
  const { user, loading } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const service = route.params?.servicio;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selection, setSelection] = useState({ service, slot: "" });
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [message, setMessage] = useState<"saved" | "saveError" | "slotConflict">();
  const slot = selection.service === service ? selection.slot : "";
  const nameError = name.trim().length < 1 || name.trim().length > 100;
  const phoneError = !/^[0-9]{8}$/.test(phone.trim());
  const [slotError, setSlotError] = useState(false);

  async function save() {
    setSubmitted(true);
    setMessage(undefined);
    const invalidSlot = !slot || Date.parse(slot) <= Date.now();
    setSlotError(invalidSlot);
    if (saving || !service || !user || nameError || phoneError || invalidSlot) return;
    setSaving(true);
    try {
      await createAppointment({ service_id: service, customer_name: name.trim(), phone: phone.trim(), starts_at: slot });
      setMessage("saved");
      setSubmitted(false);
      setName("");
      setPhone("");
      setSelection({ service, slot: "" });
      setRefresh((value) => value + 1);
    } catch (error) {
      setMessage(isSlotConflict(error) ? "slotConflict" : "saveError");
      setSelection({ service, slot: "" });
      setRefresh((value) => value + 1);
    } finally {
      setSaving(false);
    }
  }

  const button = (label: string, onPress: () => void) => (
    <Pressable accessibilityRole="button" disabled={saving} onPress={onPress}
      style={[styles.button, { backgroundColor: colors.primary }]}>
      {saving ? <ActivityIndicator color={colors.buttonText} /> :
        <Text style={{ color: colors.buttonText, fontWeight: "bold" }}>{label}</Text>}
    </Pressable>
  );

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={[styles.title, { color: colors.title }]}>{t.bookAppointment}</Text>
      <Text style={{ color: colors.secondaryText }}>{t.bookingSubtitle}</Text>
      <Text style={[styles.service, { color: colors.title, backgroundColor: colors.card }]}>
        {t.service}: {service ? t[service] : t.notSelected}
      </Text>
      {loading ? <ActivityIndicator color={colors.primary} /> : !service ? button(t.selectService, () => navigation.navigate("Services")) :
        !user ? button(t.signIn, () => navigation.navigate("AdminLogin", { bookingService: service })) : (
          <>
            <AppointmentSlots key={service} service={service} selected={slot}
              onSelect={(nextSlot) => { setSelection({ service, slot: nextSlot }); setMessage(undefined); setSlotError(false); }}
              refresh={refresh} disabled={saving} />
            <CustomInput placeholder={t.fullName} value={name} onChangeText={setName} error={submitted && nameError} />
            {submitted && nameError && <Text style={{ color: colors.error }}>{t.nameLength}</Text>}
            <CustomInput placeholder={t.phone} value={phone} onChangeText={setPhone} keyboardType="phone-pad" error={submitted && phoneError} />
            {submitted && phoneError && <Text style={{ color: colors.error }}>{t.invalidPhone}</Text>}
            {submitted && slotError && !message && <Text style={{ color: colors.error }}>{t.pickSlot}</Text>}
            <Pressable accessibilityRole="button" disabled={saving} onPress={save}
              style={[styles.button, { backgroundColor: colors.primary }]}>
              {saving ? <ActivityIndicator color={colors.buttonText} /> :
                <Text style={{ color: colors.buttonText, fontWeight: "bold" }}>{t.bookAppointment}</Text>}
            </Pressable>
            {message && <Text accessibilityLiveRegion="polite" style={{ color: message === "saved" ? colors.success : colors.error }}>{t[message]}</Text>}
          </>
        )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 25, gap: 10 },
  title: { fontSize: 26, fontWeight: "bold" },
  service: { padding: 15, borderRadius: 10, fontSize: 16, fontWeight: "bold" },
  button: { borderRadius: 10, padding: 16, alignItems: "center" },
});
