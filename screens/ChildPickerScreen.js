import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ChildPickerScreen({ navigation }) {
  const [children, setChildren] = useState([]);

  const load = async () => {
    const saved = await AsyncStorage.getItem("children");
    setChildren(saved ? JSON.parse(saved) : []);
  };

  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    load();
    return unsub;
  }, [navigation]);

  const selectChild = async (id) => {
    await AsyncStorage.setItem("activeChildId", id);
    navigation.replace("MainTabs");
  };

  const deleteChild = async (id) => {
    Alert.alert("삭제", "이 아이 프로필을 삭제할까요?", [
      { text: "취소" },
      {
        text: "삭제",
        style: "destructive",
        onPress: async () => {
          const next = children.filter((c) => c.id !== id);
          await AsyncStorage.setItem("children", JSON.stringify(next));
          const activeId = await AsyncStorage.getItem("activeChildId");
          if (activeId === id) await AsyncStorage.removeItem("activeChildId");
          setChildren(next);
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.sub}>{item.gender} · 생일 {item.birth}</Text>
      </View>
      <TouchableOpacity style={styles.pickBtn} onPress={() => selectChild(item.id)}>
        <Text style={styles.pickText}>선택</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.delBtn} onPress={() => deleteChild(item.id)}>
        <Text style={styles.delText}>삭제</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>아이 선택</Text>

      <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate("Onboarding")}>
        <Text style={styles.addText}>+ 새 아이 등록</Text>
      </TouchableOpacity>

      {children.length === 0 ? (
        <Text style={styles.empty}>등록된 아이가 없어요. “새 아이 등록”을 눌러 시작하세요.</Text>
      ) : (
        <FlatList
          data={children}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </View>
  );
}

const BG = "#F8F7F4";
const CARD = "#FFFFFF";
const LINE = "#EAE7E0";
const TEXT = "#222";
const SUB = "#666";
const ACCENT = "#FFCFB3";
const GREEN = "#8ED1B2";
const RED = "#FFB6A3";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, padding: 16 },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 12, color: TEXT },
  addBtn: { alignSelf: "flex-start", backgroundColor: ACCENT, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, marginBottom: 10 },
  addText: { fontWeight: "700", color: TEXT },
  empty: { marginTop: 20, color: SUB },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: CARD, borderWidth: 1, borderColor: LINE, borderRadius: 12, padding: 12, marginBottom: 10 },
  name: { fontSize: 16, fontWeight: "700", color: TEXT },
  sub: { fontSize: 13, color: SUB, marginTop: 4 },
  pickBtn: { backgroundColor: GREEN, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginLeft: 8 },
  pickText: { color: "#fff", fontWeight: "700" },
  delBtn: { backgroundColor: RED, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginLeft: 6 },
  delText: { color: TEXT, fontWeight: "700" },
});
