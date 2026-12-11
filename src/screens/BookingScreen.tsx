
import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import CustomInput from "../components/CustomInput";
import { useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { RootTabParamList } from "../navigation/TabNavigator";

import { useTheme } from "../contexts/ThemeContext";
import type { lightColors } from "../theme/colors";

export default function BookingScreen() {

  // Obtenemos los colores del tema actual
  const { colors } = useTheme();
  const styles = createStyles(colors);

  // Recibimos el servicio seleccionado
  const route = useRoute<RouteProp<RootTabParamList, "Booking">>();
  const servicio = route.params?.servicio;

  // Estados del formulario
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Validaciones
  const nombreError =
    submitted && nombre.trim() === "";

  const telefonoError =
    submitted && !/^[0-9]{8}$/.test(telefono.trim());

  const reservaValida =
    submitted && !nombreError && !telefonoError;

  const handleReservar = () => {
    setSubmitted(true);
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        Reservar cita
      </Text>

      <Text style={styles.subtitle}>
        Ingresa tus datos para continuar
      </Text>

      {/* Servicio seleccionado */}
      <Text style={styles.selectedService}>
        Servicio: {servicio ?? "Sin seleccionar"}
      </Text>

      {/* Campo de nombre */}
      <CustomInput
        placeholder="Nombre completo"
        value={nombre}
        onChangeText={setNombre}
        error={nombreError}
      />

      {nombreError && (
        <Text style={styles.errorText}>
          El nombre es obligatorio
        </Text>
      )}

      {/* Campo de telefono */}
      <CustomInput
        placeholder="Teléfono"
        value={telefono}
        onChangeText={setTelefono}
        keyboardType="phone-pad"
        error={telefonoError}
      />

      {telefonoError && (
        <Text style={styles.errorText}>
          El teléfono debe tener 8 dígitos
        </Text>
      )}

      {/* Boton para continuar */}
      <Pressable
        style={styles.button}
        onPress={handleReservar}
      >
        <Text style={styles.buttonText}>
          Continuar
        </Text>
      </Pressable>

      {/* Mensaje de validacion exitosa */}
      {reservaValida && (
        <Text style={styles.successText}>
          Datos validados correctamente
        </Text>
      )}

    </View>
  );
}

// Estilos dinamicos
const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 25,
    },

    selectedService: {
      backgroundColor: colors.card,
      color: colors.title,
      fontSize: 16,
      fontWeight: "bold",
      padding: 15,
      borderRadius: 10,
      marginBottom: 20,
    },

    errorText: {
      color: colors.error,
      fontSize: 12,
      marginBottom: 15,
    },

    successText: {
      color: colors.success,
      fontSize: 14,
      textAlign: "center",
      marginTop: 15,
    },

    title: {
      fontSize: 26,
      fontWeight: "bold",
      color: colors.title,
      marginBottom: 10,
    },

    subtitle: {
      fontSize: 15,
      color: colors.secondaryText,
      marginBottom: 25,
    },

    button: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 10,
      alignItems: "center",
    },

    buttonText: {
      color: colors.buttonText,
      fontSize: 16,
      fontWeight: "bold",
    },
  });
