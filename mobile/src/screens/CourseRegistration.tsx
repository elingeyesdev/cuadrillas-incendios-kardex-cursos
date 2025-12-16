import React, { useState, useRef, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Animated, Alert, Linking, RefreshControl, ActivityIndicator } from "react-native";
import CoursesService from "../services/CoursesService";
import { Ionicons } from "@expo/vector-icons";
import { useSidebar } from "../context/SidebarContext";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";

// API response types
interface Resource {
  id: string;
  resource_type: string;
  titulo: string;
  descripcion?: string;
  resource_url?: string;
  file_path?: string;
}

interface StageProgress {
  progress_id: string;
  stage_id: string;
  stage_number: number;
  stage_title: string;
  module_name: string;
  estado: string;
  is_locked: boolean;
  is_available: boolean;
  is_completed: boolean;
  is_approved: boolean;
  is_pending: boolean;
  resources: Resource[];
}

interface Course {
  id: string;
  nombre: string;
  descripcion: string;
  inicio_programado?: string;
  fin_programado?: string;
  fecha_inicio?: string;
  fecha_fin?: string;
  cantidad_asignados: number;
  stages?: any[];
}

type CourseRegistrationRouteProp = RouteProp<{ params: { courseId: string } }, 'params'>;

// Type for registration result
interface RegisterResult {
  success?: boolean;
  alreadyEnrolled?: boolean;
}

const CourseRegistration = () => {

  const { openSidebar } = useSidebar();
  const navigation = useNavigation<any>();
  const route = useRoute<CourseRegistrationRouteProp>();
  const { isAuthenticated, user } = useAuth();

  const courseId = route.params?.courseId;

  // GUARD: If courseId is missing, show error and back button
  if (!courseId) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#4b545c" />
        <Text style={styles.errorText}>No se encontró el curso. Vuelve a la lista de cursos.</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate("Courses")}
        >
          <Text style={styles.backButtonText}>Volver a Cursos</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const [courseData, setCourseData] = useState<Course | null>(null);
  const [enrolledCount, setEnrolledCount] = useState(0);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [progress, setProgress] = useState<StageProgress[]>([]);
  const [courseCompleted, setCourseCompleted] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [expandedStageId, setExpandedStageId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const scaleAnim = useRef(new Animated.Value(0)).current;

  // Fetch course details, enrollment, and progress
  const fetchAll = async () => {
    setLoading(true);
    try {
      // Get course details
      const courseRes = await CoursesService.getCourseDetails(courseId);
      setCourseData(courseRes);
      setEnrolledCount(courseRes.cantidad_asignados || 0);

      // Check enrollment
      const enrolled = await CoursesService.isUserEnrolled(courseId);
      setIsEnrolled(enrolled);

      // If enrolled, get progress
      if (enrolled) {
        const progressRes = await CoursesService.getCourseProgress(courseId);
        setProgress(progressRes.progress || []);
        setCourseCompleted(progressRes.course_completed || false);
      } else {
        setProgress([]);
        setCourseCompleted(false);
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudo cargar el curso.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, [courseId, user]);

  // Pull-to-refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAll();
    setRefreshing(false);
  };

  // Calculate age from birth date
  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age.toString();
  };

  const handleRegister = async () => {
    if (!user || !courseData) return;
    setIsRegistering(true);
    try {
      const userData = {
        nombre: user?.nombre,
        apellido: user?.apellido,
        edad: calculateAge(user?.fecha_nacimiento || "1990-01-01"),
      };
      const result = await CoursesService.registerForCourse(courseId, userData) as RegisterResult;
      if (result && (result.success === true || result.alreadyEnrolled === true)) {
        setModalVisible(true);
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }).start();
        await fetchAll();
      } else {
        Alert.alert('Error', 'No se pudo completar la inscripción.');
      }
    } catch (error: any) {
      Alert.alert('Error', 'No se pudo completar la inscripción.');
    } finally {
      setIsRegistering(false);
    }
  };

  const toggleStage = (stageId: string) => {
    setExpandedStageId(expandedStageId === stageId ? null : stageId);
  };

  const openResource = (resource: Resource) => {
    const url = resource.resource_url || resource.file_path;
    if (url) {
      Linking.openURL(url).catch(err => console.error("Couldn't load page", err));
    } else {
      Alert.alert('Aviso', 'Este recurso no tiene una URL válida.');
    }
  };

  // Format date for display (handles dd/mm/yyyy from backend)
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    // If date is already ISO, parse directly
    let date;
    if (/\d{4}-\d{2}-\d{2}/.test(dateString)) {
      date = new Date(dateString);
    } else if (/\d{2}\/\d{2}\/\d{4}/.test(dateString)) {
      // Parse dd/mm/yyyy
      const [day, month, year] = dateString.split('/').map(Number);
      date = new Date(year, month - 1, day);
    } else {
      return 'Fecha inválida';
    }
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4b545c" />
        <Text style={styles.loadingText}>Cargando curso...</Text>
      </View>
    );
  }
  if (!courseData) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#4b545c" />
        <Text style={styles.errorText}>No se encontró información del curso</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate("Courses")}
        >
          <Text style={styles.backButtonText}>Volver a Cursos</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      {/* HEADER - only chevron back and course title */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={32} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{courseData?.nombre || 'Registro al Curso'}</Text>
        <View style={{ width: 32 }} />
      </View>
      {/* COURSE DETAILS */}
      <View style={styles.courseDetailsContainer}>
        <Text style={styles.courseTitle}>{courseData.nombre}</Text>
        <Text style={styles.courseDescription}>{courseData.descripcion}</Text>

        <View style={styles.infoRow}>
          <Ionicons name="people" size={20} color="#4b545c" />
          <Text style={styles.infoText}>
            {enrolledCount} personas inscritas
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={20} color="#4b545c" />
          <Text style={styles.infoText}>
            Inicio: {formatDate((courseData.inicio_programado || courseData.fecha_inicio) ?? '')}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={20} color="#4b545c" />
          <Text style={styles.infoText}>
            Fin: {formatDate((courseData.fin_programado || courseData.fecha_fin) ?? '')}
          </Text>
        </View>
      </View>

      {/* AUTHENTICATION CHECK */}
      {!isAuthenticated && (
        <View style={styles.guestNotice}>
          <Ionicons name="information-circle" size={24} color="#2196F3" />
          <Text style={styles.guestNoticeText}>
            Debes iniciar sesión para inscribirte en este curso
          </Text>
        </View>
      )}

      {/* REGISTRATION BUTTON - Only shown if authenticated AND NOT ENROLLED */}
      {isAuthenticated && user && !isEnrolled && (
        <View style={styles.formContainer}>
          <TouchableOpacity
            style={[styles.button, isRegistering && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={isRegistering}
          >
            <Text style={styles.buttonText}>
              {isRegistering ? 'Inscribiendo...' : 'Inscribirme'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* STAGES LIST - Only shown if enrolled */}
      {isEnrolled && progress.length > 0 && (
        <View style={styles.stagesContainer}>
          <Text style={styles.stagesTitle}>Progreso del Curso</Text>
          {progress.map((stage) => {
            const isExpanded = expandedStageId === stage.stage_id;
            // Badge logic
            let badge = null;
            if (stage.is_locked) badge = { text: 'Bloqueado', color: 'gray', icon: 'lock' };
            else if (stage.is_approved) badge = { text: 'Aprobado', color: 'green', icon: 'checkmark-circle' };
            else if (stage.is_pending) badge = { text: 'Pendiente', color: 'orange', icon: 'time' };
            else if (stage.is_available) badge = { text: 'Disponible', color: 'blue', icon: 'unlock' };

            return (
              <View key={stage.stage_id} style={styles.stageCard}>
                <TouchableOpacity
                  style={styles.stageHeader}
                  disabled={stage.is_locked}
                  onPress={() => toggleStage(stage.stage_id)}
                >
                  <View style={styles.stageHeaderInfo}>
                    <Text style={styles.stageNumber}>Etapa {stage.stage_number}</Text>
                    <Text style={styles.stageTitle}>{stage.module_name}</Text>
                  </View>
                  <View style={[styles.badge, { backgroundColor: badge?.color || '#ccc' }]}>
                    <Ionicons name={badge?.icon as any || 'help'} size={18} color="#fff" />
                    <Text style={styles.badgeText}>{badge?.text}</Text>
                  </View>
                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={24}
                    color="#555"
                  />
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.resourcesContainer}>
                    <Text style={styles.stageDescription}>{stage.module_name}</Text>
                    {stage.resources && stage.resources.map(resource => (
                      <TouchableOpacity
                        key={resource.id}
                        style={styles.resourceItem}
                        onPress={() => openResource(resource)}
                      >
                        <Ionicons
                          name={resource.resource_type === 'video' ? 'play-circle' : 'document-text'}
                          size={24}
                          color="#4b545c"
                        />
                        <Text style={styles.resourceTitle}>{resource.titulo}</Text>
                      </TouchableOpacity>
                    ))}
                    {(!stage.resources || stage.resources.length === 0) && (
                      <Text style={styles.noResourcesText}>No hay recursos disponibles.</Text>
                    )}

                    {/* Mark as completed button */}
                    {stage.is_available && !stage.is_completed && (
                      <TouchableOpacity
                        style={styles.completeButton}
                        onPress={async () => {
                          try {
                            await CoursesService.completeStage(courseId, stage.stage_id);
                            Alert.alert('Etapa completada', 'Esperando aprobación del administrador.');
                            await fetchAll();
                          } catch (e) {
                            Alert.alert('Error', 'No se pudo marcar como completada.');
                          }
                        }}
                      >
                        <Text style={styles.completeButtonText}>Marcar como Completado</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            );
          })}
          {courseCompleted && (
            <View style={styles.congratsCard}>
              <Ionicons name="trophy" size={48} color="#FFD700" />
              <Text style={styles.congratsText}>¡Felicidades! Has completado el curso.</Text>
            </View>
          )}
        </View>
      )}

      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalContent, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.iconContainer}>
              <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
            </View>
            <Text style={styles.modalTitle}>Inscripción al curso realizada con éxito</Text>
            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeModalButtonText}>Cerrar</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>

    </ScrollView>
  );
};

export default CourseRegistration;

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

  courseDetailsContainer: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  courseTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#333",
    marginBottom: 10,
  },

  courseDescription: {
    fontSize: 16,
    color: "#666",
    marginBottom: 15,
    lineHeight: 22,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  infoText: {
    fontSize: 14,
    color: "#555",
    marginLeft: 8,
  },

  guestNotice: {
    width: "90%",
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  guestNoticeText: {
    fontSize: 14,
    color: "#1976D2",
    marginLeft: 10,
    flex: 1,
  },

  formContainer: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  formTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginBottom: 15,
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
    color: "#333",
  },

  readOnlyInput: {
    backgroundColor: "#e9ecef",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#ced4da",
  },

  readOnlyText: {
    fontSize: 16,
    color: "#495057",
  },

  button: {
    backgroundColor: "#4b545c",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  buttonDisabled: {
    backgroundColor: "#CCCCCC",
  },

  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },

  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },

  backButton: {
    marginTop: 20,
    backgroundColor: "#4b545c",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },

  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    width: '85%',
    maxWidth: 400,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  iconContainer: {
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  closeModalButton: {
    backgroundColor: '#4b545c',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  closeModalButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  stagesContainer: {
    width: "90%",
    marginBottom: 20,
  },
  stagesTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
    marginBottom: 15,
  },
  stageCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  stageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f8f9fa',
  },
  stageHeaderInfo: {
    flex: 1,
  },
  stageNumber: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    marginBottom: 2,
  },
  stageTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  resourcesContainer: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  stageDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    fontStyle: 'italic',
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resourceTitle: {
    marginLeft: 10,
    fontSize: 15,
    color: '#333',
  },
  noResourcesText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  // --- ADDED STYLES ---
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 10,
  },
  badgeText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 6,
    fontSize: 13,
  },
  completeButton: {
    backgroundColor: '#1976D2',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 18,
  },
  completeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  congratsCard: {
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
    elevation: 2,
  },
  congratsText: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 18,
    marginTop: 10,
    textAlign: 'center',
  },
});
