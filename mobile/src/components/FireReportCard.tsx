import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface FireReportCardProps {
  title: string;
  date: string;
  risk: string;
  color: string;
  onPress: () => void;
}

export default function FireReportCard({
  title,
  date,
  risk,
  color,
  onPress,
}: FireReportCardProps) {
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[styles.cardContainer, { borderLeftColor: color }]}
    >
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subText}>{date}</Text>

      <View style={styles.row}>
        <View style={styles.riskContainer}>
          <Ionicons name="flame" size={22} color={color} />
          <Text style={styles.riskText}>{risk}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    width: "90%",
    alignSelf: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    borderLeftWidth: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
  },
  subText: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  row: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  riskContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  riskText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
