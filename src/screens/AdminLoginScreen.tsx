
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";

import CustomInput from "../components/CustomInput";
import ThemeSwitch from "../components/ThemeSwitch";

import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/StackNavigator";

import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";

export default function AdminLoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Contexto de autenticacion
  const { user, loading, signIn, signOut } = useAuth();

  // Contexto del tema
  const { colors } = useTheme();

  const styles = createStyles(colors);

  // Estados del formulario
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Validaciones
  const emailError =
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const passwordError = password.trim() === "";

  // Inicio de sesion
  const handleLogin = async () => {
    setSubmitted(true);
    setErrorMessage("");

    if (emailError || passwordError) {
      return;
    }

    setProcessing(true);

    try {
      await signIn(email.trim(), password);

      setEmail("");
      setPassword("");
      setSubmitted(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Error al iniciar sesión"
      );
    } finally {
      setProcessing(false);
    }
  };

  // Cierre de sesion
  const handleLogout = async () => {
    setProcessing(true);
    setErrorMessage("");

    try {
      await signOut();
    } catch (error) {
      setErrorMessage("No se pudo cerrar la sesión");
    } finally {
      setProcessing(false);
    }
  };

  // Recuperacion de la sesion
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.content}>

        {/* Usuario autenticado */}
        {user ? (
          <>
            <Text style={styles.title}>Mi cuenta</Text>

            <Text style={styles.subtitle}>
              Bienvenido a BarberHub
            </Text>

            <View style={styles.accountCard}>
              <Text style={styles.accountLabel}>
                Correo electrónico
              </Text>

              <Text style={styles.accountEmail}>
                {user.email}
              </Text>

              <Text style={styles.successText}>
                Sesión activa
              </Text>
            </View>

            {errorMessage !== "" && (
              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            )}

            <Pressable
              style={[
                styles.button,
                processing && styles.disabledButton,
              ]}
              onPress={handleLogout}
              disabled={processing}
            >
              {processing ? (
                <ActivityIndicator color={colors.buttonText} />
              ) : (
                <Text style={styles.buttonText}>
                  Cerrar sesión
                </Text>
              )}
            </Pressable>
          </>
        ) : (
          <>
            {/* Usuario sin autenticar */}
            <Text style={styles.title}>Iniciar sesión</Text>

            <Text style={styles.subtitle}>
              Accede a tu cuenta de BarberHub
            </Text>

            <CustomInput
              placeholder="Correo electrónico"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              error={submitted && emailError}
            />

            {submitted && emailError && (
              <Text style={styles.errorText}>
                Ingresa un correo válido
              </Text>
            )}

            <CustomInput
              placeholder="Contraseña"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              error={submitted && passwordError}
            />

            {submitted && passwordError && (
              <Text style={styles.errorText}>
                La contraseña es obligatoria
              </Text>
            )}

            {errorMessage !== "" && (
              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            )}

            <Pressable
              style={[
                styles.button,
                processing && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={processing}
            >
              {processing ? (
                <ActivityIndicator color={colors.buttonText} />
              ) : (
                <Text style={styles.buttonText}>
                  Iniciar sesión
                </Text>
              )}
            </Pressable>

            <Pressable
              style={styles.registerLink}
              onPress={() => navigation.navigate("Register")}
              disabled={processing}
            >
              <Text style={styles.registerText}>
                ¿No tienes una cuenta? Regístrate
              </Text>
            </Pressable>
          </>
        )}

        {/* Configuracion del tema */}
        <View style={styles.settings}>
          <Text style={styles.settingsTitle}>
            Configuración
          </Text>

          <ThemeSwitch />
        </View>

      </View>
    </ScrollView>
  );
}

// Tipo de los colores
import type { lightColors } from "../theme/colors";

// Estilos dinamicos
const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },

    container: {
      flexGrow: 1,
      backgroundColor: colors.background,
      padding: 25,
      justifyContent: "center",
      alignItems: "center",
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
      marginBottom: 10,
    },

    subtitle: {
      fontSize: 15,
      color: colors.secondaryText,
      textAlign: "center",
      marginBottom: 30,
    },

    errorText: {
      color: colors.error,
      fontSize: 12,
      marginBottom: 15,
    },

    button: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
      marginTop: 10,
    },

    buttonText: {
      color: colors.buttonText,
      fontSize: 16,
      fontWeight: "bold",
    },

    disabledButton: {
      opacity: 0.6,
    },

    registerLink: {
      marginTop: 20,
      alignItems: "center",
    },

    registerText: {
      color: colors.error,
      fontSize: 14,
      fontWeight: "600",
    },

    accountCard: {
      backgroundColor: colors.card,
      padding: 20,
      borderRadius: 12,
      marginBottom: 20,
    },

    accountLabel: {
      fontSize: 14,
      color: colors.secondaryText,
      marginBottom: 8,
    },

    accountEmail: {
      fontSize: 16,
      fontWeight: "bold",
      color: colors.title,
    },

    successText: {
      color: colors.success,
      fontSize: 14,
      marginTop: 15,
    },

    settings: {
      marginTop: 35,
    },

    settingsTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.title,
      marginBottom: 15,
    },
  });
