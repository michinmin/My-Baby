import { View, Text, StyleSheet } from "react-native";
export default function ChildManageScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>👶 아이 관리</Text>
      <Text>아이 추가/수정/삭제 기능이 들어갑니다.</Text>
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, alignItems: "center", justifyContent: "center" }, title: { fontSize: 22, fontWeight: "700", marginBottom: 8 }});
