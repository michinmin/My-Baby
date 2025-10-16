import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>설정 화면</Text>
      <Text style={styles.sub}>알림 주기, 데이터 백업 등 나중에 붙입니다.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#F8F7F4", padding: 16 },
  title: { fontSize: 16, fontWeight: "700", marginBottom: 6 },
  sub: { color: "#666" },
});
