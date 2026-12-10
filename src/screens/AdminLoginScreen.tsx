
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import CustomInput from "../components/CustomInput";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/StackNavigator";
import { useAuth } from "../contexts/AuthContext";

export default function AdminLoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Obtenemos los datos y funciones del contexto
  const { user, loading, signIn, signOut } = useAuth();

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

  // Esperamos mientras se recupera la sesion
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#C8102E" />
      </View>
    );
  }

  // Si existe un usuario autenticado
  if (user) {
    return (
      <View style={styles.container}>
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
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Cerrar sesión
            </Text>
          )}
        </Pressable>
      </View>
    );
  }

  // Si no existe una sesion, mostramos el formulario
  return (
    <View style={styles.container}>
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
          <ActivityIndicator color="#FFFFFF" />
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6F9",
    padding: 25,
    justifyContent: "center",
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0B2A5B",
    textAlign: "center",
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
  },

  errorText: {
    color: "#C8102E",
    fontSize: 12,
    marginBottom: 15,
  },

  button: {
    backgroundColor: "#C8102E",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#FFFFFF",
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
    color: "#C8102E",
    fontSize: 14,
    fontWeight: "600",
  },

  accountCard: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },

  accountLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },

  accountEmail: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0B2A5B",
  },

  successText: {
    color: "#16A34A",
    fontSize: 14,
    marginTop: 15,
  },
});
