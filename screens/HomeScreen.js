import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

/** ---------------------------
 *  일정 기준표 (간단 버전)
 *  --------------------------- */
const vaccineSchedule = [
  { month: 0,  title: "BCG(결핵), B형간염 1차" },
  { month: 2,  title: "DTaP 1차, 폴리오 1차, Hib 1차, 폐렴구균 1차, 로타바이러스 1차" },
  { month: 4,  title: "DTaP 2차, 폴리오 2차, Hib 2차, 폐렴구균 2차, 로타바이러스 2차" },
  { month: 6,  title: "DTaP 3차, 폴리오 3차, Hib 3차, B형간염 3차, 로타바이러스 3차" },
  { month: 12, title: "MMR 1차, 수두 1차, Hib 4차, 폐렴구균 4차" },
  { month: 15, title: "DTaP 4차, IPV 4차" },
  { month: 24, title: "A형간염 1차" },
  { month: 30, title: "A형간염 2차" },
];

const checkupSchedule = [
  { month: 4,  title: "1차 영유아 건강검진" },
  { month: 9,  title: "2차 영유아 건강검진" },
  { month: 18, title: "3차 영유아 건강검진" },
  { month: 30, title: "4차 영유아 건강검진" },
  { month: 42, title: "5차 영유아 건강검진" },
  { month: 54, title: "6차 영유아 건강검진" },
  { month: 66, title: "7차 영유아 건강검진" },
  { month: 80, title: "8차 영유아 건강검진" },
];

/** ---------------------------
 *  계산 함수 (선언 먼저 → 사용)
 *  --------------------------- */
function calcAgeInMonths(birth) {
  const birthDate = new Date(birth);
  const now = new Date();
  const years = now.getFullYear() - birthDate.getFullYear();
  const months = now.getMonth() - birthDate.getMonth();
  return years * 12 + months;
}

function getNextSchedule(ageInMonths) {
  const nextVaccine = vaccineSchedule.find((v) => v.month > ageInMonths);
  const nextCheckup = checkupSchedule.find((c) => c.month > ageInMonths);
  return {
    vaccine: nextVaccine ? nextVaccine.title : "모든 예방접종 완료 🎉",
    checkup: nextCheckup ? nextCheckup.title : "모든 검진 완료 🎉",
  };
}

/** ---------------------------
 *  HomeScreen
 *  --------------------------- */
export default function HomeScreen() {
  const [child, setChild] = useState(null);
  const [todos, setTodos] = useState([]);

  // ✅ 아이 정보 불러오기 + 오늘 할 일 계산
  useEffect(() => {
    const loadChild = async () => {
      try {
        const saved = await AsyncStorage.getItem("childInfo");
        if (saved) {
          const parsed = JSON.parse(saved);
          setChild(parsed);

          const months = calcAgeInMonths(parsed.birth);
          const upcoming = [
            ...vaccineSchedule
              .filter((v) => v.month >= months && v.month <= months + 1)
              .map((v) => ({ id: `v${v.month}`, title: v.title, done: false })),
            ...checkupSchedule
              .filter((c) => c.month >= months && c.month <= months + 1)
              .map((c) => ({ id: `c${c.month}`, title: c.title, done: false })),
          ];

          setTodos(
            upcoming.length
              ? upcoming
              : [{ id: "none", title: "예정된 일정이 없습니다 🎉", done: false }]
          );
        }
      } catch (e) {
        console.log("loadChild error:", e);
      }
    };

    loadChild();
  }, []);

  // ✅ 다음 일정 자동 알림 예약
  useEffect(() => {
    const scheduleNextNotification = async () => {
      if (!child) return;

      const ageMonths = calcAgeInMonths(child.birth);
      const nextVaccine = vaccineSchedule.find((v) => v.month > ageMonths);
      const nextCheckup = checkupSchedule.find((c) => c.month > ageMonths);

      const nextItem =
        nextVaccine && nextCheckup
          ? nextVaccine.month < nextCheckup.month
            ? nextVaccine
            : nextCheckup
          : nextVaccine || nextCheckup;

      if (!nextItem) return;

      const birthDate = new Date(child.birth);
      const targetDate = new Date(birthDate);
      targetDate.setMonth(birthDate.getMonth() + nextItem.month);
      targetDate.setHours(9, 0, 0);

      if (targetDate > new Date()) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: "📅 아기 일정 알림",
            body: `오늘은 ${nextItem.title} 날이에요!`,
          },
          trigger: targetDate,
        });
        console.log("✅ 알림 예약 완료:", targetDate.toLocaleString());
      }
    };

    scheduleNextNotification();
  }, [child]);

  // ✅ 할 일 완료 토글
  const toggleTodo = (id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  // ✅ 빠른 실행 버튼
  const handleQuickAction = () => {
    Alert.alert("안내", "나중에 ‘빠른 접종 완료 체크’ 기능이 들어갑니다!");
  };

  // ✅ 알림 테스트 버튼
  const sendTestNotification = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "예방접종 알림 💉",
        body: "이번 주는 DTaP 4차 접종 시기입니다!",
      },
      trigger: null,
    });
  };

  const ageInMonths = child ? calcAgeInMonths(child.birth) : 0;
  const next = getNextSchedule(ageInMonths);
  const nextActionText = `다음 검진: ${next.checkup}\n예방접종: ${next.vaccine}`;
  const childLine = child
    ? `${child.name} (${child.gender}) / 생일: ${child.birth}`
    : "아이 정보가 아직 없어요 (온보딩에서 등록)";

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.hello}>안녕하세요 👋</Text>
        <Text style={styles.childInfo}>{childLine}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>다음 할 일</Text>
        <Text style={styles.cardText}>{nextActionText}</Text>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity style={styles.cardButton} onPress={handleQuickAction}>
            <Text style={styles.cardButtonText}>빠른 실행</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cardButton} onPress={sendTestNotification}>
            <Text style={styles.cardButtonText}>🔔 알림 테스트</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>오늘 해야 할 것</Text>
        <FlatList
          data={todos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.todoItem, item.done && styles.todoDone]}
              onPress={() => toggleTodo(item.id)}
            >
              <View style={[styles.checkbox, item.done && styles.checkboxChecked]}>
                {item.done && <Text style={styles.checkboxTick}>✓</Text>}
              </View>
              <Text style={[styles.todoText, item.done && styles.todoTextDone]}>
                {item.title}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
}

/** ---------------------------
 *  스타일
 *  --------------------------- */
const BG = "#F8F7F4";
const CARD = "#FFFFFF";
const ACCENT = "#FFCFB3";
const TEXT_MAIN = "#222";
const TEXT_SUB = "#666";
const LINE = "#EAE7E0";
const GREEN = "#7AC89F";

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, paddingHorizontal: 16, paddingTop: 18 },
  header: { marginBottom: 12 },
  hello: { fontSize: 20, fontWeight: "700", color: TEXT_MAIN, marginBottom: 6 },
  childInfo: { fontSize: 14, color: TEXT_SUB },
  card: {
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: LINE,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: TEXT_MAIN, marginBottom: 8 },
  cardText: { fontSize: 14, color: TEXT_SUB, lineHeight: 20, marginBottom: 12 },
  cardButton: {
    alignSelf: "flex-start",
    backgroundColor: ACCENT,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cardButtonText: { fontSize: 14, fontWeight: "700", color: TEXT_MAIN },
  section: { flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: TEXT_MAIN, marginBottom: 10 },
  todoItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CARD,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: LINE,
  },
  todoDone: { opacity: 0.7 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: LINE,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: { backgroundColor: GREEN, borderColor: GREEN },
  checkboxTick: { color: "#fff", fontWeight: "900" },
  todoText: { flex: 1, fontSize: 14, color: TEXT_MAIN },
  todoTextDone: { textDecorationLine: "line-through", color: TEXT_SUB },
});
