
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import CustomInput from "../components/CustomInput";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/StackNavigator";

export default function AdminLoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Estados para almacenar los datos del usuario
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Validaciones del formulario
  const emailError =
    submitted && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const passwordError =
    submitted && password.trim() === "";

  // Funcion que se ejecuta al presionar Iniciar sesion
  const handleLogin = () => {
    setSubmitted(true);

    if (email.trim() === "" || password.trim() === "") {
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return;
    }

    navigation.navigate("AdminDashboard", {
      email: email.trim(),
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Administrador</Text>

      <Text style={styles.subtitle}>
        Inicia sesión para administrar las citas
      </Text>

      {/* Correo electronico */}
      <CustomInput
        placeholder="Correo electrónico"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        error={emailError}
      />

      {emailError && (
        <Text style={styles.errorText}>
          Ingresa un correo válido
        </Text>
      )}

      {/* Contraseña */}
      <CustomInput
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={true}
        error={passwordError}
      />

      {passwordError && (
        <Text style={styles.errorText}>
          La contraseña es obligatoria
        </Text>
      )}

      {/* Boton de inicio de sesion */}
      <Pressable
        style={styles.button}
        onPress={handleLogin}
      >
        <Text style={styles.buttonText}>
          Iniciar sesión
        </Text>
      </Pressable>

      {/* Enlace a la pantalla de registro */}
      <Pressable
        style={styles.registerLink}
        onPress={() => navigation.navigate("Register")}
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

  errorText: {
    color: "#C8102E",
    fontSize: 12,
    marginBottom: 15,
  },

  subtitle: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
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

  registerLink: {
    marginTop: 20,
    alignItems: "center",
  },

  registerText: {
    color: "#C8102E",
    fontSize: 14,
    fontWeight: "600",
  },
});
