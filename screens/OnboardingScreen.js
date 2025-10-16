import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Image, StyleSheet, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function OnboardingScreen({ navigation }) {
  const [name, setName] = useState("");
  const [birth, setBirth] = useState("");
  const [gender, setGender] = useState("");

  // 이미 아이가 있으면 → 아이 선택화면으로
  useEffect(() => {
    const checkSaved = async () => {
      const saved = await AsyncStorage.getItem("children");
      if (saved) navigation.replace("ChildPicker");
    };
    checkSaved();
  }, []);

  const handleRegister = async () => {
    if (!name || !birth || !gender) {
      Alert.alert("안내", "모든 정보를 입력해주세요!");
      return;
    }
    try {
      const id = Date.now().toString();
      const saved = await AsyncStorage.getItem("children");
      const list = saved ? JSON.parse(saved) : [];
      const next = [...list, { id, name, birth, gender }];

      await AsyncStorage.setItem("children", JSON.stringify(next));
      await AsyncStorage.setItem("activeChildId", id);

      // 첫 등록이면 바로 탭으로, 여러 명 중 추가면 선택화면으로 가도 됨
      navigation.replace("MainTabs");
    } catch (e) {
      Alert.alert("오류", "저장 중 문제가 발생했어요 😢");
      console.log(e);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require("../assets/images/character-baby-800.png")} style={styles.character} resizeMode="contain" />
      <Text style={styles.title}>아이 등록하기 👶</Text>

      <TextInput style={styles.input} placeholder="아이 이름" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="생년월일 (예: 2020-03-15)" value={birth} onChangeText={setBirth} />

      <View style={styles.genderContainer}>
        <TouchableOpacity style={[styles.genderButton, gender === "남" && styles.genderSelected]} onPress={() => setGender("남")}>
          <Text>남</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.genderButton, gender === "여" && styles.genderSelected]} onPress={() => setGender("여")}>
          <Text>여</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
        <Text style={styles.registerText}>등록하기</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.registerButton, { marginTop: 10, backgroundColor: "#EAE7E0" }]} onPress={() => navigation.replace("ChildPicker")}>
        <Text style={[styles.registerText, { fontSize: 14 }]}>이미 등록된 아이 선택하기</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5EFE6", alignItems: "center", justifyContent: "center", padding: 20 },
  character: { width: 200, height: 200, marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 20 },
  input: { width: "90%", borderWidth: 1, borderColor: "#DDD", borderRadius: 10, padding: 12, marginBottom: 10, backgroundColor: "#FFF" },
  genderContainer: { flexDirection: "row", justifyContent: "space-around", width: "70%", marginVertical: 10 },
  genderButton: { borderWidth: 1, borderColor: "#CCC", borderRadius: 8, paddingVertical: 10, paddingHorizontal: 30, backgroundColor: "#FFF" },
  genderSelected: { backgroundColor: "#E1F6E6", borderColor: "#7AC89F" },
  registerButton: { backgroundColor: "#FFCFB3", paddingVertical: 12, paddingHorizontal: 40, borderRadius: 12, marginTop: 20 },
  registerText: { fontSize: 18, fontWeight: "600" },
});
