
import { useCallback, useState } from "react";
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
import LanguageSwitch from "../components/LanguageSwitch";

import { useFocusEffect } from "@react-navigation/native";
import type { CompositeScreenProps } from "@react-navigation/native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { RootTabParamList } from "../navigation/TabNavigator";
import { isAdmin } from "../services/appointmentService";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/StackNavigator";

import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

import type { lightColors } from "../theme/colors";
import type { translations } from "../i18n/translations";

type Props = CompositeScreenProps<
  BottomTabScreenProps<RootTabParamList, "AdminLogin">,
  NativeStackScreenProps<RootStackParamList, "MainTabs">
>;

export default function AdminLoginScreen({ navigation, route }: Props) {

  // Consumimos nuestros tres contextos globales
  const { user, loading, signIn, signOut } = useAuth();
  const { colors } = useTheme();
  const { t } = useLanguage();

  const styles = createStyles(colors);

  const [adminId, setAdminId] = useState<string>();
  const [roleFailed, setRoleFailed] = useState(false);
  const userId = user?.id;
  const bookingService = route.params?.bookingService;

  useFocusEffect(useCallback(() => {
    if (userId && bookingService) {
      navigation.setParams({ bookingService: undefined });
      navigation.navigate("Booking", { servicio: bookingService });
    }
  }, [navigation, bookingService, userId]));

  useFocusEffect(useCallback(() => {
    let active = true;
    setAdminId(undefined);
    setRoleFailed(false);
    if (userId) {
      isAdmin()
        .then((allowed) => { if (active && allowed) setAdminId(userId); })
        .catch(() => { if (active) setRoleFailed(true); });
    }
    return () => { active = false; };
  }, [userId]));

  // Estados del formulario
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [processing, setProcessing] = useState(false);

  const [errorMessage, setErrorMessage] =
    useState<keyof typeof translations.es | "">("");

  // Validaciones
  const emailError =
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const passwordError = password.trim() === "";

  // Iniciar sesion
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

      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "invalid_credentials"
      ) {
        setErrorMessage("invalidCredentials");
      } else {
        setErrorMessage("loginError");
      }

    } finally {
      setProcessing(false);
    }
  };

  // Cerrar sesion
  const handleLogout = async () => {
    setProcessing(true);
    setErrorMessage("");

    try {
      await signOut();
    } catch {
      setErrorMessage("logoutError");
    } finally {
      setProcessing(false);
    }
  };

  // Esperamos mientras se recupera la sesion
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

        {user ? (
          <>
            {/* Usuario autenticado */}
            <Text style={styles.title}>
              {t.myAccount}
            </Text>

            <Text style={styles.subtitle}>
              {t.welcome}
            </Text>

            <View style={styles.accountCard}>
              <Text style={styles.accountLabel}>
                {t.email}
              </Text>

              <Text style={styles.accountEmail}>
                {user.email}
              </Text>

              <Text style={styles.successText}>
                {t.activeSession}
              </Text>
            </View>

            {errorMessage !== "" && (
              <Text style={styles.errorText}>
                {t[errorMessage]}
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
                  {t.signOut}
                </Text>
              )}
            </Pressable>
            <Pressable style={styles.button} disabled={processing} onPress={() => navigation.navigate("MyAppointments")}>
              <Text style={styles.buttonText}>{t.myAppointments}</Text>
            </Pressable>
            {adminId === user.id && (
              <Pressable style={styles.button} disabled={processing} onPress={() => navigation.navigate("AdminDashboard")}>
                <Text style={styles.buttonText}>{t.adminDashboard}</Text>
              </Pressable>
            )}
            {roleFailed && <Text style={styles.errorText}>{t.loadError}</Text>}
          </>
        ) : (
          <>
            {/* Formulario de inicio de sesion */}
            <Text style={styles.title}>
              {t.signIn}
            </Text>

            <Text style={styles.subtitle}>
              {t.loginSubtitle}
            </Text>

            <CustomInput
              placeholder={t.email}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              error={submitted && emailError}
            />

            {submitted && emailError && (
              <Text style={styles.errorText}>
                {t.invalidEmail}
              </Text>
            )}

            <CustomInput
              placeholder={t.password}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              error={submitted && passwordError}
            />

            {submitted && passwordError && (
              <Text style={styles.errorText}>
                {t.requiredPassword}
              </Text>
            )}

            {errorMessage !== "" && (
              <Text style={styles.errorText}>
                {t[errorMessage]}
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
                  {t.signIn}
                </Text>
              )}
            </Pressable>

            <Pressable
              style={styles.registerLink}
              onPress={() => navigation.navigate("Register")}
              disabled={processing}
            >
              <Text style={styles.registerText}>
                {t.noAccount}
              </Text>
            </Pressable>
          </>
        )}

        {/* Configuracion */}
        <View style={styles.settings}>
          <Text style={styles.settingsTitle}>
            {t.settings}
          </Text>

          <ThemeSwitch />
          <LanguageSwitch />
        </View>

      </View>
    </ScrollView>
  );
}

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
