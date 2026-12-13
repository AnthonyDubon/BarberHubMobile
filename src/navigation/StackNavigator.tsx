
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import TabNavigator from "./TabNavigator";
import type { NavigatorScreenParams } from "@react-navigation/native";
import type { RootTabParamList } from "./TabNavigator";
import AdminDashboardScreen from "../screens/AdminDashboardScreen";
import MyAppointmentsScreen from "../screens/MyAppointmentsScreen";
import EditAppointmentScreen from "../screens/EditAppointmentScreen";
import RegisterScreen from "../screens/RegisterScreen";

import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<RootTabParamList> | undefined;
  AdminDashboard: undefined;
  MyAppointments: undefined;
  EditAppointment: { id: string };
  Register: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function StackNavigator() {

  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <Stack.Navigator
      initialRouteName="MainTabs"
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.card,
        },

        headerTintColor: colors.title,

        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />

      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ title: t.adminDashboard }} />
      <Stack.Screen name="MyAppointments" component={MyAppointmentsScreen} options={{ title: t.myAppointments }} />
      <Stack.Screen name="EditAppointment" component={EditAppointmentScreen} options={{ title: t.editAppointment }} />

      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: t.register }}
      />
    </Stack.Navigator>
  );
}
