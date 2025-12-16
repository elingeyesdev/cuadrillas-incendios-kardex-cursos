import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSidebar } from "../context/SidebarContext";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import ChangePasswordModal from "../components/ChangePasswordModal";

// Avatar temporal
const TEMP_AVATAR =
  "https://cdn-icons-png.flaticon.com/512/149/149071.png";

const Perfil = () => {
  const navigation = useNavigation<any>();
  const { openSidebar } = useSidebar();
  const { user, logout, isLoading } = useAuth();
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Format date helper
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("es-BO");
    } catch {
      return dateString;
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigation.navigate("Welcome");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Show loading while user data is being fetched
  if (isLoading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#4b545c" />
        <Text style={{ marginTop: 10 }}>Cargando perfil...</Text>
      </View>
    );
  }

  // If no user is logged in, show message for guests
  if (!user) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        {/* HEADER CON ICONO DEL SIDEBAR */}
        <View style={styles.header}>
          <TouchableOpacity onPress={openSidebar}>
            <Ionicons name="menu" size={32} color="#000" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Perfil</Text>

          {/* espacio para mantener centrado el título */}
          <View style={{ width: 32 }} />
        </View>

        {/* GUEST MESSAGE */}
        <View style={styles.guestContainer}>
          <Ionicons name="person-add-outline" size={80} color="#4b545c" />
          <Text style={styles.guestMessage}>
            Todos pueden ayudar con algo, regístrate en el sistema para tener una
            cuenta si eres un voluntario, bombero, médico y etc.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              navigation.replace("Login");
            }}
          >
            <Text style={styles.buttonText}>Iniciar Sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* HEADER CON ICONO DEL SIDEBAR */}
      <View style={styles.header}>
        <TouchableOpacity onPress={openSidebar}>
          <Ionicons name="menu" size={32} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Mi Perfil</Text>

        {/* espacio para mantener centrado el título */}
        <View style={{ width: 32 }} />
      </View>

      {/* AVATAR */}
      <View style={styles.avatarContainer}>
        <Image source={{ uri: TEMP_AVATAR }} style={styles.avatar} />
        <Text style={styles.userName}>
          {user.nombre} {user.apellido}
        </Text>
      </View>

      {/* INFORMACIÓN PERSONAL */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Información Personal</Text>

        <Text style={styles.label}>Nombre</Text>
        <TextInput
          style={styles.input}
          value={user.nombre || "N/A"}
          editable={false}
        />

        <Text style={styles.label}>Apellido</Text>
        <TextInput
          style={styles.input}
          value={user.apellido || "N/A"}
          editable={false}
        />

        <Text style={styles.label}>Cédula de Identidad</Text>
        <TextInput
          style={styles.inputDisabled}
          value={user.ci || "N/A"}
          editable={false}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={user.email || "N/A"}
          editable={false}
        />

        <Text style={styles.label}>Teléfono</Text>
        <TextInput
          style={styles.input}
          value={user.telefono || "N/A"}
          editable={false}
        />

        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.label}>Género</Text>
            <TextInput
              style={styles.input}
              value={user.genero?.descripcion || "N/A"}
              editable={false}
            />
          </View>

          <View style={styles.column}>
            <Text style={styles.label}>Tipo de Sangre</Text>
            <TextInput
              style={styles.input}
              value={user.tipos_sangre?.descripcion || "N/A"}
              editable={false}
            />
          </View>
        </View>

        <Text style={styles.label}>Fecha de Nacimiento</Text>
        <TextInput
          style={styles.inputDisabled}
          value={formatDate(user.fecha_nacimiento)}
          editable={false}
        />

        <Text style={styles.label}>Nivel de Entrenamiento</Text>
        <TextInput
          style={styles.inputDisabled}
          value={user.niveles_entrenamiento?.nivel || "N/A"}
          editable={false}
        />

        <Text style={styles.label}>Rol</Text>
        <TextInput
          style={styles.inputDisabled}
          value={user.role?.nombre || "N/A"}
          editable={false}
        />

        <Text style={styles.label}>Estado</Text>
        <TextInput
          style={styles.inputDisabled}
          value={user.estados_sistema?.nombre || "N/A"}
          editable={false}
        />
      </View>

      {/* INFORMACIÓN DEL SISTEMA */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Información del Sistema</Text>

        <Text style={styles.sysLabel}>Creado:</Text>
        <Text style={styles.sysValue}>{formatDate(user.creado)}</Text>

        <Text style={styles.sysLabel}>Actualizado:</Text>
        <Text style={styles.sysValue}>{formatDate(user.actualizado)}</Text>
      </View>

      {/* BOTÓN CERRAR SESIÓN */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={22} color="#fff" />
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>

      {/* CHANGE PASSWORD MODAL (KEEPED BUT UNUSED) */}
      <ChangePasswordModal
        visible={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onSuccess={() => setShowPasswordModal(false)}
      />
    </ScrollView>
  );
};

export default Perfil;

/* ====== ESTILOS ======= */

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f3f3f3",
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 50,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
  },

  avatarContainer: {
    alignItems: "center",
    marginBottom: 20,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 60,
    marginBottom: 10,
  },

  userName: {
    fontSize: 20,
    fontWeight: "700",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
  },

  guestContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
    paddingTop: 80,
    minHeight: 400,
  },

  guestMessage: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 30,
    lineHeight: 24,
    color: "#333",
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },

  label: {
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 5,
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
  },

  inputDisabled: {
    backgroundColor: "#e6e6e6",
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: "#d4d4d4",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  column: {
    width: "48%",
  },

  button: {
    backgroundColor: "#007BFF",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },

  sysLabel: {
    fontWeight: "600",
    marginTop: 10,
  },

  sysValue: {
    marginBottom: 5,
  },

  logoutButton: {
    flexDirection: "row",
    backgroundColor: "#007BFF",
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },

  logoutText: {
    color: "#fff",
    fontWeight: "700",
    marginLeft: 8,
  },
});
