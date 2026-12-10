
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import TabNavigator from "./TabNavigator";
import AdminDashboardScreen from "../screens/AdminDashboardScreen";
import RegisterScreen from "../screens/RegisterScreen";

export type RootStackParamList = {
  MainTabs: undefined;
  AdminDashboard: { email: string };
  Register: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function StackNavigator() {
  return (
    <Stack.Navigator initialRouteName="MainTabs">

      <Stack.Screen
        name="MainTabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{ title: "Administrador" }}
      />

      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: "Registro" }}
      />

    </Stack.Navigator>
  );
}
