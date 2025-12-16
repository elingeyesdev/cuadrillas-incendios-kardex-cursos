import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";



const SCREEN_WIDTH = Dimensions.get("window").width;

const Sidebar = () => {
  const { isOpen, closeSidebar, goTo } = useSidebar();
  const { logout } = useAuth();


  const slideAnim = React.useRef(new Animated.Value(-SCREEN_WIDTH)).current;

  React.useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: isOpen ? 0 : -SCREEN_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOpen]);

  return (
    <>
      {/* OVERLAY OSCURO */}
      {isOpen && (
        <TouchableWithoutFeedback onPress={closeSidebar}>
          <View style={styles.overlay} />
        </TouchableWithoutFeedback>
      )}

      {/* SIDEBAR */}
      <Animated.View style={[styles.sidebar, { transform: [{ translateX: slideAnim }] }]}>

        {/* PERFIL */}
        <TouchableOpacity style={styles.item} onPress={() => goTo("Profile")}>
          <Ionicons name="person-circle-outline" size={26} color="#fff" />
          <Text style={styles.itemText}>Perfil</Text>
        </TouchableOpacity>

        {/* REPORTES */}
        <TouchableOpacity style={styles.item} onPress={() => goTo("Reportes")}>
          <Ionicons name="document-text-outline" size={24} color="#fff" />
          <Text style={styles.itemText}>Reportes</Text>
        </TouchableOpacity>

        {/* CURSOS */}
        <TouchableOpacity style={styles.item} onPress={() => goTo("Cursos")}>
          <Ionicons name="newspaper-outline" size={24} color="#fff" />
          <Text style={styles.itemText}>Cursos</Text>
        </TouchableOpacity>

        {/* MAPA */}
        <TouchableOpacity style={styles.item} onPress={() => goTo("Mapa")}>
          <Ionicons name="map-outline" size={24} color="#fff" />
          <Text style={styles.itemText}>Mapa</Text>
        </TouchableOpacity>

        {/* LOGOUT */}
        <TouchableOpacity
          style={styles.item}
          onPress={async () => {
            await logout();
            goTo("Welcome");
          }}>
          <View style={styles.logoutBox}>
            <Ionicons name="log-out-outline" size={24} color="#4b545c" />
            <Text style={[styles.itemText, { color: "#4b545c" }]}>Cerrar Sesión</Text>
          </View>
        </TouchableOpacity>

      </Animated.View>
    </>
  );
};

export default Sidebar;

const styles = StyleSheet.create({
  sidebar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: SCREEN_WIDTH * 0.65,
    backgroundColor: "#4b545c",   // COLOR PRINCIPAL
    paddingTop: 100,
    paddingHorizontal: 20,
    zIndex: 20,
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    zIndex: 10,
  },

  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
  },

  icon: {
    marginRight: 14,
  },

  itemText: {
    fontSize: 18,
    color: "#fff",
    fontWeight: "600",
  },
  logoutBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffffff',
    margin: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
});
