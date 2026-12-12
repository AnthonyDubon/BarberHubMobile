
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { translations } from "../i18n/translations";

// Idiomas disponibles
type Language = "es" | "en";

// Propiedades del contexto
type LanguageContextType = {
  language: Language;
  t: typeof translations.es;
  changeLanguage: (newLanguage: Language) => Promise<void>;
};

// Creamos el contexto
const LanguageContext = createContext<
  LanguageContextType | undefined
>(undefined);

// Proveedor del contexto
export function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {

  // Idioma inicial
  const [language, setLanguage] = useState<Language>("es");

  // Recuperamos el idioma guardado
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguage =
          await AsyncStorage.getItem("language");

        if (savedLanguage === "es" || savedLanguage === "en") {
          setLanguage(savedLanguage);
        }
      } catch (error) {
        console.log("Error al recuperar el idioma:", error);
      }
    };

    loadLanguage();
  }, []);

  // Cambiamos y guardamos el idioma
  const changeLanguage = async (newLanguage: Language) => {
    setLanguage(newLanguage);

    try {
      await AsyncStorage.setItem("language", newLanguage);
    } catch (error) {
      console.log("Error al guardar el idioma:", error);
    }
  };

  // Obtenemos las traducciones del idioma actual
  const t = translations[language];

  return (
    <LanguageContext.Provider
      value={{ language, t, changeLanguage }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// Hook personalizado
export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage debe utilizarse dentro de LanguageProvider"
    );
  }

  return context;
}
