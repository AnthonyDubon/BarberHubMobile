import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/StackNavigator";
import AppointmentList from "../components/AppointmentList";

export default function MyAppointmentsScreen({ navigation }: NativeStackScreenProps<RootStackParamList, "MyAppointments">) {
  return <AppointmentList onEdit={(id) => navigation.navigate("EditAppointment", { id })} />;
}
