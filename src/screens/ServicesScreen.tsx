
import { useCallback, useState } from "react";

import { listServices } from "../services/barberService";
import type { Service } from "../types/service";
import {
  ActivityIndicator,
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { RootTabParamList } from "../navigation/TabNavigator";

import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import type { lightColors } from "../theme/colors";

const serviceDetails = {
  haircut: { description: "haircutDescription", icon: "content-cut" },
  beard: { description: "beardDescription", icon: "face-man" },
  haircutBeard: { description: "haircutBeardDescription", icon: "auto-fix" },
} as const;

export default function ServicesScreen() {

  const navigation =
    useNavigation<BottomTabNavigationProp<RootTabParamList>>();

  // Obtenemos los colores del tema actual
  const { colors } = useTheme();
  const { t } = useLanguage();

  // Generamos los estilos dinamicos
  const styles = createStyles(colors);

  const [retry, setRetry] = useState(0);
  const [catalog, setCatalog] = useState<{ items: Service[]; retry: number }>();
  const services = catalog?.retry === retry ? catalog?.items ?? [] : [];
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);


  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    listServices()
      .then((result) => { if (active) setCatalog({ items: result, retry }); })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retry]));

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.title}>
        {t.ourServices}
      </Text>

      <Text style={styles.subtitle}>
        {t.servicesSubtitle}
      </Text>

      {loading && <ActivityIndicator color={colors.primary} />}
      {failed && (
        <Pressable onPress={() => setRetry(retry + 1)}>
          <Text style={{ color: colors.error }}>{t.loadError} {t.retry}</Text>
        </Pressable>
      )}
      {!loading && !failed && services.map((service) => (
        <View key={service.id} style={styles.card}>

          <View style={styles.cardHeader}>

            <View style={styles.iconContainer}>
              <MaterialCommunityIcons
                name={serviceDetails[service.id].icon}
                size={28}
                color={colors.error}
              />
            </View>

            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>
                {t[service.id]}
              </Text>

              <Text style={styles.duration}>
                {service.duration_minutes} min
              </Text>
            </View>

            <Text style={styles.price}>
              L {service.price}
            </Text>

          </View>

          <Text style={styles.description}>
            {t[serviceDetails[service.id].description]}
          </Text>

          {/* Enviamos el servicio seleccionado a Reservar */}
          <Pressable
            style={styles.button}
            onPress={() =>
              navigation.navigate("Booking", {
                servicio: service.id,
              })
            }
          >
            <Text style={styles.buttonText}>
              {t.selectService}
            </Text>
          </Pressable>

        </View>
      ))}

    </ScrollView>
  );
}

// Estilos dinamicos
const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 16,
    },

    title: {
      color: colors.title,
      fontSize: 26,
      fontWeight: "bold",
      marginBottom: 8,
    },

    subtitle: {
      color: colors.secondaryText,
      fontSize: 14,
      marginBottom: 24,
    },

    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 14,
    },

    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },

    iconContainer: {
      backgroundColor: colors.iconBackground,
      padding: 12,
      borderRadius: 12,
    },

    serviceInfo: {
      flex: 1,
    },

    serviceName: {
      color: colors.title,
      fontSize: 16,
      fontWeight: "bold",
    },

    duration: {
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 4,
    },

    price: {
      color: colors.error,
      fontSize: 18,
      fontWeight: "bold",
    },

    description: {
      color: colors.secondaryText,
      fontSize: 14,
      marginTop: 16,
      marginBottom: 16,
    },

    button: {
      backgroundColor: colors.primary,
      borderRadius: 8,
      padding: 13,
      alignItems: "center",
    },

    buttonText: {
      color: colors.buttonText,
      fontWeight: "bold",
    },
  });

