import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Report {
  id: string;
  title: string;
  level: string;
  color: string;
}

interface Props {
  visible: boolean;
  onToggle: () => void;
  reports: Report[];
}

const SlideReportPanel = ({ visible, onToggle, reports }: Props) => {
  const slideAnim = useRef(new Animated.Value(-260)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 0 : -260,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  return (
    <Animated.View
      style={[styles.container, { transform: [{ translateX: slideAnim }] }]}
    >
      {/* TITULO */}
      <View style={styles.header}>
        <Ionicons name="document-text-outline" size={20} color="#000" />
        <Text style={styles.headerTitle}>Reportes</Text>
        <Text style={styles.count}>({reports.length})</Text>
      </View>

      {/* LISTA */}
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.reportItem}>
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <View>
              <Text style={styles.reportTitle}>{item.title}</Text>
              <Text style={styles.reportLevel}>Nivel: {item.level}</Text>
            </View>
          </View>
        )}
      />

      {/* FIRE ICON */}
      <TouchableOpacity style={styles.chevron} onPress={onToggle}>
        <Ionicons
          name="flame"
          size={26}
          color="#fff"
        />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default SlideReportPanel;

/* 🎨 ESTILOS */
const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 0,
    top: 100,
    bottom: 40,
    width: 260,
    backgroundColor: "#ffffff",
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    paddingHorizontal: 15,
    paddingTop: 15,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 2, height: 3 },
    zIndex: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 6,
  },

  count: {
    fontSize: 14,
    marginLeft: 4,
  },

  reportItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eaeaea",
  },

  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },

  reportTitle: {
    fontSize: 14,
    fontWeight: "600",
  },

  reportLevel: {
    fontSize: 12,
    color: "#666",
  },

  chevron: {
    position: "absolute",
    right: -26,
    top: "50%",
    transform: [{ translateY: -20 }],
    width: 26,
    height: 40,
    backgroundColor: "#4b545c",
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
