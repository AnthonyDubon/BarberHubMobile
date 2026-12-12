
import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import CustomInput from "../components/CustomInput";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";
import type { lightColors } from "../theme/colors";

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const { t } = useLanguage();

  // Obtenemos los colores del tema actual
  const { colors } = useTheme();
  const styles = createStyles(colors);

  // Estados del formulario
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Estados para validaciones y mensajes
  const [submitted, setSubmitted] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Validaciones
  const emailError =
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const passwordError = password.length < 6;

  const confirmPasswordError =
    confirmPassword === "" || password !== confirmPassword;

  // Funcion para registrar al usuario
  const handleRegister = async () => {
    setSubmitted(true);
    setErrorMessage("");
    setSuccessMessage("");

    if (emailError || passwordError || confirmPasswordError) {
      return;
    }

    setRegistering(true);

    try {
      await signUp(email.trim(), password);

      setSuccessMessage("registerSuccess");

      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setSubmitted(false);
    } catch (error) {
      setErrorMessage("registerError");
    } finally {
      setRegistering(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.content}>

        <Text style={styles.title}>{t.createAccount}</Text>

        <Text style={styles.subtitle}>
          {t.registerSubtitle}
        </Text>

        {/* Correo electronico */}
        <CustomInput
          placeholder={t.email}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          error={submitted && emailError}
        />

        {submitted && emailError && (
          <Text style={styles.validationError}>
            {t.invalidEmail}
          </Text>
        )}

        {/* Contraseña */}
        <CustomInput
          placeholder={t.password}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          error={submitted && passwordError}
        />

        {submitted && passwordError && (
          <Text style={styles.validationError}>
            {t.passwordLength}
          </Text>
        )}

        {/* Confirmar contraseña */}
        <CustomInput
          placeholder={t.confirmPassword}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          error={submitted && confirmPasswordError}
        />

        {submitted && confirmPasswordError && (
          <Text style={styles.validationError}>
            {t.passwordMismatch}
          </Text>
        )}

        {/* Mensaje de error de Supabase */}
        {errorMessage !== "" && (
          <Text style={styles.errorMessage}>
            {t.registerError}
          </Text>
        )}

        {/* Mensaje de registro exitoso */}
        {successMessage !== "" && (
          <Text style={styles.successMessage}>
            {t.registerSuccess}
          </Text>
        )}

        {/* Boton de registro */}
        <TouchableOpacity
          style={[
            styles.button,
            registering && styles.disabledButton,
          ]}
          onPress={handleRegister}
          disabled={registering}
        >
          {registering ? (
            <ActivityIndicator color={colors.buttonText} />
          ) : (
            <Text style={styles.buttonText}>
              {t.signUp}
            </Text>
          )}
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

// Estilos dinamicos
const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },

    container: {
      flexGrow: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 24,
      backgroundColor: colors.background,
    },

    content: {
      width: "100%",
      maxWidth: 450,
    },

    title: {
      fontSize: 28,
      fontWeight: "bold",
      color: colors.title,
      textAlign: "center",
      marginBottom: 8,
    },

    subtitle: {
      fontSize: 15,
      color: colors.secondaryText,
      textAlign: "center",
      marginBottom: 30,
    },

    button: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 15,
    },

    disabledButton: {
      opacity: 0.6,
    },

    buttonText: {
      color: colors.buttonText,
      fontSize: 16,
      fontWeight: "bold",
    },

    validationError: {
      color: colors.error,
      fontSize: 12,
      marginBottom: 10,
    },

    errorMessage: {
      color: colors.error,
      textAlign: "center",
      marginTop: 10,
    },

    successMessage: {
      color: colors.success,
      textAlign: "center",
      marginTop: 10,
    },
  });

