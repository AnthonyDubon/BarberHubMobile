
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { lightColors, darkColors } from "../theme/colors";

// Tipos de tema disponibles
type Theme = "light" | "dark";

// Definimos los datos del contexto
type ThemeContextType = {
  theme: Theme;
  colors: typeof lightColors;
  toggleTheme: () => Promise<void>;
};

// Creamos el contexto
const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

// Creamos el proveedor
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  // Recuperamos el tema guardado
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem("theme");

        if (savedTheme === "light" || savedTheme === "dark") {
          setTheme(savedTheme);
        }
      } catch (error) {
        console.log("Error al recuperar el tema:", error);
      }
    };

    loadTheme();
  }, []);

  // Funcion para cambiar el tema
  const toggleTheme = async () => {
    const newTheme = theme === "light" ? "dark" : "light";

    setTheme(newTheme);

    try {
      await AsyncStorage.setItem("theme", newTheme);
    } catch (error) {
      console.log("Error al guardar el tema:", error);
    }
  };

  // Seleccionamos los colores segun el tema
  const colors = theme === "light" ? lightColors : darkColors;

  return (
    <ThemeContext.Provider value={{ theme, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Hook personalizado para consumir el contexto
export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme debe utilizarse dentro de ThemeProvider"
    );
  }

  return context;
}
