import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import { currentTemperature } from "../services/weatherService";

export default function WeatherCard() {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const [temperature, setTemperature] = useState<number>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 10000);
    currentTemperature(controller.signal)
      .then((value) => { if (active) setTemperature(value); })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => clearTimeout(timeout));
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, []);

  return (
    <View style={{ marginTop: 16, padding: 16, gap: 6, borderRadius: 12, backgroundColor: colors.card }}>
      <Text style={{ color: colors.title, fontWeight: "bold", fontSize: 16 }}>{t.weatherTitle} · San Pedro Sula</Text>
      {failed ? <Text style={{ color: colors.secondaryText }}>{t.weatherError}</Text> :
        temperature === undefined ? <ActivityIndicator color={colors.primary} /> :
        <Text style={{ color: colors.text }}>{new Intl.NumberFormat(language).format(temperature)} °C</Text>}
    </View>
  );
}
