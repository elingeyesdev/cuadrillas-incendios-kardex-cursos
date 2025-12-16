import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface Props {
  title: string;
  description: string;
  enrolled: number;
  creationDate?: string;
  color?: string;
  onPress?: () => void;
}

const CourseCard = ({
  title,
  description,
  enrolled,
  creationDate,
  color = "#4b545c",
  onPress,
}: Props) => {
  // Format date for display
  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  return (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: color }]}
      onPress={onPress}
    >
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.desc}>{description}</Text>

      <View style={styles.row}>
        <Ionicons name="person-outline" size={20} color={color} />
        <Text style={[styles.enrolledText, { color }]}>{enrolled} inscritos</Text>
      </View>

      {creationDate && (
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={16} color="#999" />
          <Text style={styles.dateText}>{formatDate(creationDate)}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default CourseCard;

const styles = StyleSheet.create({
  card: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 6,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  desc: {
    fontSize: 13,
    color: "#666",
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  enrolledText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 6,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  dateText: {
    fontSize: 12,
    color: "#999",
    marginLeft: 4,
  },
});
