// navigation/MainTabs.js
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import HomeScreen from "../screens/HomeScreen";
import RecordsScreen from "../screens/RecordsScreen";      // ← 복수형으로!
import SettingsScreen from "../screens/SettingsScreen";
import Ionicons from "@expo/vector-icons/Ionicons";
import NotificationsScreen from "../screens/NotificationsScreen";
const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#222",
        tabBarInactiveTintColor: "#9AA0A6",
        tabBarStyle: { height: 58, paddingBottom: 6, paddingTop: 6 },
        tabBarIcon: ({ color, size }) => {
          const map = {
            Home: "home",
            Records: "checkmark-done",
            Settings: "settings",
          };
          return <Ionicons name={map[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: "홈" }} />
      <Tab.Screen name="Records" component={RecordsScreen} options={{ title: "기록" }} />{/* ← 여기서도 */}
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: "설정" }} />
      <Tab.Screen
  name="Notifications"
  component={NotificationsScreen}
  options={{ title: "알림" }}
/>
    </Tab.Navigator>
  );
}
