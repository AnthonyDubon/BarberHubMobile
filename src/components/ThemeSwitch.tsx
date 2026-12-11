
import { View, Text, Switch, StyleSheet } from "react-native";
import { useTheme } from "../contexts/ThemeContext";

export default function ThemeSwitch() {
  const { theme, colors, toggleTheme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card },
      ]}
    >
      <Text style={[styles.label, { color: colors.text }]}>
        Modo oscuro
      </Text>

      <Switch
        value={theme === "dark"}
        onValueChange={toggleTheme}
        trackColor={{
          false: colors.border,
          true: colors.primary,
        }}
        thumbColor={colors.buttonText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },

  label: {
    fontSize: 16,
    fontWeight: "500",
  },
});
