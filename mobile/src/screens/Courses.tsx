import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSidebar } from "../context/SidebarContext";
import CourseCard from "../components/CourseCard";
import CoursesService from "../services/CoursesService";

import { useNavigation, useFocusEffect } from "@react-navigation/native";

interface Course {
  id: string;
  nombre: string;
  descripcion: string;
  cantidad_asignados: number;
  fecha_creacion: string;
}

const Courses = () => {
  const { openSidebar } = useSidebar();
  const navigation = useNavigation<any>();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Refresh courses when screen gains focus (e.g., navigating back)
  useFocusEffect(
    React.useCallback(() => {
      loadCourses();
    }, [])
  );

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await CoursesService.fetchCourses();
      setCourses(data);
    } catch (err) {
      console.error("Error loading courses:", err);
      setError("No se pudieron cargar los cursos. Por favor, intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleCoursePress = (course: Course) => {
    navigation.navigate("CourseRegistration", { courseId: course.id });
  };

  // Assign colors to courses cyclically
  const colors = ["#EE895B", "#4CB050", "#FFB300", "#5C6BC0", "#EC407A"];

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={openSidebar}>
          <Ionicons name="menu" size={32} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Cursos</Text>

        <View style={{ width: 32 }} />
      </View>

      {/* LOADING STATE */}
      {loading && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#4b545c" />
          <Text style={styles.loadingText}>Cargando cursos...</Text>
        </View>
      )}

      {/* ERROR STATE */}
      {error && !loading && (
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={60} color="#FF5722" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadCourses}>
            <Text style={styles.retryButtonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* COURSES LIST */}
      {!loading && !error && courses.length === 0 && (
        <View style={styles.centerContainer}>
          <Ionicons name="school-outline" size={60} color="#999" />
          <Text style={styles.emptyText}>No hay cursos disponibles</Text>
        </View>
      )}

      {!loading && !error && courses.map((course, index) => (
        <CourseCard
          key={course.id}
          title={course.nombre}
          description={course.descripcion}
          enrolled={course.cantidad_asignados}
          creationDate={course.fecha_creacion}
          color={colors[index % colors.length]}
          onPress={() => handleCoursePress(course)}
        />
      ))}

    </ScrollView>
  );
};

export default Courses;

const styles = StyleSheet.create({
  container: {
    paddingTop: 80,
    paddingBottom: 40,
    backgroundColor: "#f1f1f1",
    alignItems: "center",
    flexGrow: 1,
  },

  header: {
    width: "90%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },

  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 20,
  },

  retryButton: {
    marginTop: 20,
    backgroundColor: "#FF5722",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },

  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: "#999",
  },
});
