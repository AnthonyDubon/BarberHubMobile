
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
} from "react-native";

import WeatherCard from "../components/WeatherCard";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { RootTabParamList } from "../navigation/TabNavigator";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";

import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import type { lightColors } from "../theme/colors";

export default function HomeScreen() {
  const navigation =
    useNavigation<BottomTabNavigationProp<RootTabParamList>>();

  // Obtenemos los colores del tema actual
  const { colors } = useTheme();
  const { t } = useLanguage();

  // Generamos los estilos dinamicos
  const styles = createStyles(colors);

  return (
    <ScrollView style={styles.container}>

      {/* Encabezado */}
      <View style={styles.header}>
        <Text style={styles.logo}>BarberHub</Text>

        <Ionicons
          name="menu"
          size={28}
          color={colors.title}
        />
      </View>

      <View style={styles.content}>

        {/* Tarjeta principal */}
        <View style={styles.hero}>
          <Text style={styles.label}>BARBERHUB</Text>

          <Text style={styles.title}>
            {t.heroTitle}
          </Text>

          <Image
            source={require("../../assets/images/barberia.png")}
            style={styles.barberImage}
            resizeMode="cover"
          />

          <Text style={styles.description}>
            {t.heroDescription}
          </Text>

          <Pressable
            style={styles.button}
            onPress={() => navigation.navigate("Booking")}
          >
            <Text style={styles.buttonText}>
              {t.bookAppointment}
            </Text>
          </Pressable>
        </View>

        {/* Seccion de servicios */}
        <WeatherCard />

        <Text style={styles.sectionTitle}>
          {t.ourServices}
        </Text>

        <View style={styles.services}>

          <View style={styles.serviceCard}>
            <MaterialCommunityIcons
              name="content-cut"
              size={30}
              color={colors.error}
            />

            <Text style={styles.serviceName}>
              {t.haircut}
            </Text>

            <Text style={styles.serviceDescription}>
              {t.haircutStyle}
            </Text>
          </View>

          <View style={styles.serviceCard}>
            <MaterialCommunityIcons
              name="face-man"
              size={30}
              color={colors.error}
            />

            <Text style={styles.serviceName}>
              {t.beard}
            </Text>

            <Text style={styles.serviceDescription}>
              {t.beardStyle}
            </Text>
          </View>

        </View>
      </View>
    </ScrollView>
  );
}

// Estilos dinamicos
const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    barberImage: {
      width: "100%",
      height: 180,
      borderRadius: 16,
      marginBottom: 20,
    },

    header: {
      padding: 20,
      backgroundColor: colors.card,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },

    logo: {
      color: colors.title,
      fontSize: 24,
      fontWeight: "bold",
    },

    content: {
      padding: 20,
    },

    hero: {
      backgroundColor: colors.heroBackground,
      borderRadius: 18,
      padding: 24,
    },

    label: {
      color: colors.heroLabel,
      fontSize: 12,
      fontWeight: "bold",
      marginBottom: 14,
    },

    title: {
      color: colors.heroTitle,
      fontSize: 30,
      fontWeight: "bold",
      marginBottom: 16,
    },

    description: {
      color: colors.heroDescription,
      fontSize: 15,
      lineHeight: 24,
      marginBottom: 24,
    },

    button: {
      backgroundColor: colors.primary,
      padding: 15,
      borderRadius: 8,
      alignItems: "center",
    },

    buttonText: {
      color: colors.buttonText,
      fontWeight: "bold",
      fontSize: 16,
    },

    sectionTitle: {
      fontSize: 23,
      fontWeight: "bold",
      color: colors.title,
      marginTop: 30,
      marginBottom: 16,
    },

    services: {
      flexDirection: "row",
      gap: 12,
    },

    serviceCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
    },

    serviceName: {
      fontSize: 15,
      fontWeight: "bold",
      color: colors.text,
    },

    serviceDescription: {
      fontSize: 12,
      color: colors.secondaryText,
      marginTop: 6,
    },
  });

