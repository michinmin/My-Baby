import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * RecordsScreen
 * - 완료한 영유아검진 / 예방접종 기록 보기 및 체크 저장
 * - 나중에는 Firebase나 달력과 연결해 알림/통계 표시 가능
 */
export default function RecordsScreen() {
  const [records, setRecords] = useState([
    { id: "r1", title: "생후 4개월 예방접종 (DTP 2차, 폴리오 2차)", done: false },
    { id: "r2", title: "생후 6개월 영유아 건강검진", done: false },
    { id: "r3", title: "생후 12개월 예방접종 (MMR 1차, 수두 1차)", done: true },
  ]);

  // 앱 실행 시 저장된 기록 불러오기
  useEffect(() => {
    const loadRecords = async () => {
      const saved = await AsyncStorage.getItem("records");
      if (saved) setRecords(JSON.parse(saved));
    };
    loadRecords();
  }, []);

  // 변경 시 저장
  useEffect(() => {
    AsyncStorage.setItem("records", JSON.stringify(records));
  }, [records]);

  const toggleDone = (id) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r))
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>예방접종 / 검진 기록</Text>
      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 30 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.item, item.done && styles.itemDone]}
            onPress={() => toggleDone(item.id)}
          >
            <View style={[styles.checkBox, item.done && styles.checkBoxChecked]}>
              {item.done && <Text style={styles.checkMark}>✓</Text>}
            </View>
            <Text style={[styles.text, item.done && styles.textDone]}>{item.title}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const BG = "#FFF8F0";
const CARD = "#FFF";
const LINE = "#EEE";
const GREEN = "#7AC89F";
const TEXT_MAIN = "#222";
const TEXT_SUB = "#666";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, padding: 20 },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 14, color: TEXT_MAIN },
  item: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: LINE,
    marginBottom: 8,
  },
  itemDone: { opacity: 0.7 },
  checkBox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: LINE,
    borderRadius: 6,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBoxChecked: { backgroundColor: GREEN, borderColor: GREEN },
  checkMark: { color: "#FFF", fontWeight: "900" },
  text: { flex: 1, fontSize: 14, color: TEXT_MAIN },
  textDone: { textDecorationLine: "line-through", color: TEXT_SUB },
});
