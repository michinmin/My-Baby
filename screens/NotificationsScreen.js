import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from "react-native";
import * as Notifications from "expo-notifications";

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState([]);

  // 예약된 알림 불러오기
  const loadNotifications = async () => {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    setNotifications(scheduled);
  };

  // 알림 하나 취소하기
  const cancelNotification = async (id) => {
    await Notifications.cancelScheduledNotificationAsync(id);
    loadNotifications();
  };

  // ✅ 테스트용 알림 예약 버튼 (10초 뒤 도착)
  const sendTestScheduledNotification = async () => {
    try {
      const trigger = new Date(Date.now() + 10000); // 10초 뒤
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "테스트 알림 🕒",
          body: "10초 뒤에 도착하는 예약 알림입니다!",
        },
        trigger,
      });
      Alert.alert("✅ 예약 완료", "10초 뒤에 알림이 도착합니다!");
      loadNotifications();
    } catch (e) {
      console.log(e);
      Alert.alert("오류", "웹에서는 예약 알림이 동작하지 않아요. 실제 기기에서 테스트하세요!");
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📅 예약된 알림 목록</Text>

      {/* ✅ 테스트 예약 버튼 */}
      <TouchableOpacity style={styles.testBtn} onPress={sendTestScheduledNotification}>
        <Text style={styles.testText}>⏰ 테스트 알림 예약</Text>
      </TouchableOpacity>

      {notifications.length === 0 ? (
        <Text style={styles.empty}>현재 예약된 알림이 없습니다.</Text>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.identifier}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.content.title}</Text>
              <Text style={styles.cardBody}>{item.content.body}</Text>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => cancelNotification(item.identifier)}
              >
                <Text style={styles.deleteText}>삭제</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7F4",
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
  },
  empty: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
    marginTop: 30,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  cardBody: {
    fontSize: 14,
    color: "#666",
    marginBottom: 6,
  },
  deleteBtn: {
    backgroundColor: "#FFB6A3",
    padding: 8,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  deleteText: {
    color: "#222",
    fontWeight: "600",
  },
  // ✅ 테스트 버튼 스타일
  testBtn: {
    backgroundColor: "#A8E6CF",
    padding: 10,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  testText: {
    color: "#222",
    fontWeight: "700",
  },
});
