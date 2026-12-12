
import { View, Text, Pressable, StyleSheet } from "react-native";

import { useLanguage } from "../contexts/LanguageContext";
import { useTheme } from "../contexts/ThemeContext";
import type { lightColors } from "../theme/colors";

export default function LanguageSwitch() {

  // Obtenemos el idioma y las traducciones
  const { language, t, changeLanguage } = useLanguage();

  // Obtenemos los colores del tema actual
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>

      <Text style={styles.label}>
        {t.language}
      </Text>

      <View style={styles.options}>

        <Pressable
          style={[
            styles.button,
            language === "es" && styles.activeButton,
          ]}
          onPress={() => changeLanguage("es")}
        >
          <Text
            style={[
              styles.buttonText,
              language === "es" && styles.activeText,
            ]}
          >
            Español
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.button,
            language === "en" && styles.activeButton,
          ]}
          onPress={() => changeLanguage("en")}
        >
          <Text
            style={[
              styles.buttonText,
              language === "en" && styles.activeText,
            ]}
          >
            English
          </Text>
        </Pressable>

      </View>
    </View>
  );
}

const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.card,
      padding: 15,
      borderRadius: 10,
      marginBottom: 20,
    },

    label: {
      fontSize: 16,
      fontWeight: "500",
      color: colors.text,
      marginBottom: 12,
    },

    options: {
      flexDirection: "row",
      gap: 10,
    },

    button: {
      flex: 1,
      padding: 12,
      borderRadius: 8,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },

    activeButton: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    buttonText: {
      color: colors.text,
      fontWeight: "500",
    },

    activeText: {
      color: colors.buttonText,
    },
  });
