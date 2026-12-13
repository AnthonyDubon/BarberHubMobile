
import type { ServiceId } from "../types/service";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import HomeScreen from "../screens/HomeScreen";
import ServicesScreen from "../screens/ServicesScreen";
import BookingScreen from "../screens/BookingScreen";
import AdminLoginScreen from "../screens/AdminLoginScreen";

import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

export type RootTabParamList = {
  Home: undefined;
  Services: undefined;
  Booking: { servicio?: ServiceId } | undefined;
  AdminLogin: { bookingService?: ServiceId } | undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function TabNavigator() {

  // Obtenemos los colores y las traducciones
  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        tabBarActiveTintColor: colors.error,
        tabBarInactiveTintColor: colors.secondaryText,

        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },

        headerStyle: {
          backgroundColor: colors.card,
        },

        headerTintColor: colors.title,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: t.home,
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="home"
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Services"
        component={ServicesScreen}
        options={{
          title: t.services,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="content-cut"
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Booking"
        component={BookingScreen}
        options={{
          title: t.booking,
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="calendar-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="AdminLogin"
        component={AdminLoginScreen}
        options={{
          title: t.account,
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
