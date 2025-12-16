import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import Feather from "@expo/vector-icons/Feather";

type Props = {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
};

const PushNotificationAlert = ({
  visible,
  title,
  message,
  onClose,
}: Props) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: visible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Ícono */}
      <Feather name="bell" size={28} color="#fff" style={styles.icon} />

      {/* Texto */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>

      {/* Botón cerrar */}
      <TouchableOpacity onPress={onClose}>
        <Feather name="x" size={24} color="#fff" />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default PushNotificationAlert;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 40,
    left: 15,
    right: 15,
    backgroundColor: "#4b545c",
    padding: 14,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    zIndex: 999,
  },
  icon: {
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    marginBottom: 3,
  },
  message: {
    color: "#fff",
    fontSize: 14,
  },
});
