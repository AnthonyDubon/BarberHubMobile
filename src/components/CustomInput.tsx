
import { TextInput, StyleSheet } from "react-native";
import type { KeyboardTypeOptions } from "react-native";

import { useTheme } from "../contexts/ThemeContext";
import type { lightColors } from "../theme/colors";

// Propiedades que recibira nuestro componente
type CustomInputProps = {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  error?: boolean;
};

export default function CustomInput({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = "default",
  error = false,
}: CustomInputProps) {

  // Obtenemos los colores del tema actual
  const { colors } = useTheme();

  // Generamos los estilos dinamicos
  const styles = createStyles(colors);

  return (
    <TextInput
      style={[styles.input, error && styles.inputError]}
      placeholder={placeholder}
      placeholderTextColor={colors.secondaryText}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize="none"
    />
  );
}

// Estilos dinamicos del componente
const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
    input: {
      backgroundColor: colors.input,
      color: colors.text,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      padding: 15,
      marginBottom: 15,
      fontSize: 16,
    },

    inputError: {
      borderColor: colors.error,
    },
  });
