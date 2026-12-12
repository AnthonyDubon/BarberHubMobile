
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { RootTabParamList } from "../navigation/TabNavigator";

import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import type { lightColors } from "../theme/colors";

// Arreglo de servicios disponibles
const services = [
  {
    id: 1,
    name: "haircut",
    description: "haircutDescription",
    duration: "30 min",
    price: 80,
    icon: "content-cut",
  },
  {
    id: 2,
    name: "beard",
    description: "beardDescription",
    duration: "20 min",
    price: 60,
    icon: "face-man",
  },
  {
    id: 3,
    name: "haircutBeard",
    description: "haircutBeardDescription",
    duration: "60 min",
    price: 180,
    icon: "auto-fix",
  },
] as const;

export default function ServicesScreen() {

  const navigation =
    useNavigation<BottomTabNavigationProp<RootTabParamList>>();

  // Obtenemos los colores del tema actual
  const { colors } = useTheme();
  const { t } = useLanguage();

  // Generamos los estilos dinamicos
  const styles = createStyles(colors);

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.title}>
        {t.ourServices}
      </Text>

      <Text style={styles.subtitle}>
        {t.servicesSubtitle}
      </Text>

      {/* Recorremos el arreglo de servicios */}
      {services.map((service) => (
        <View key={service.id} style={styles.card}>

          <View style={styles.cardHeader}>

            <View style={styles.iconContainer}>
              <MaterialCommunityIcons
                name={service.icon}
                size={28}
                color={colors.error}
              />
            </View>

            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>
                {t[service.name]}
              </Text>

              <Text style={styles.duration}>
                {service.duration}
              </Text>
            </View>

            <Text style={styles.price}>
              L {service.price}
            </Text>

          </View>

          <Text style={styles.description}>
            {t[service.description]}
          </Text>

          {/* Enviamos el servicio seleccionado a Reservar */}
          <Pressable
            style={styles.button}
            onPress={() =>
              navigation.navigate("Booking", {
                servicio: service.name,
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

