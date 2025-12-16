import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSidebar } from "../context/SidebarContext";
import { getReports } from "../services/reportService";

import FireReportCard from "../components/FireReportCard";
import FireReportBottomSheet from "../components/FireReportBottomSheet";
import ReportModal from "../components/ReportModal";

type GravityType = "Controlado" | "Contenido" | "Activo" | "Fuera de control";

interface Report {
  id: string;
  nombre_lugar: string;
  fecha_hora: string;
  nivel_gravedad: {
    nombre: GravityType;
    color: string;
  };
  ubicacion?: {
    type: string;
    coordinates: [number, number]; // [longitude, latitude]
  };
}

const Home = () => {
  const { openSidebar } = useSidebar();

  const [controlado, setControlado] = useState(false);
  const [contenido, setContenido] = useState(false);
  const [activo, setActivo] = useState(false);
  const [fueraControl, setFueraControl] = useState(false);

  const [sheetVisible, setSheetVisible] = useState(false);
  const [currentReport, setCurrentReport] = useState<any>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);

  const fetchReports = async () => {
    setRefreshing(true);
    try {
      const data = await getReports();
      setReports(data);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const gravityColor: Record<GravityType, string> = {
    Controlado: "#228b22",
    Contenido: "#ffa500",
    Activo: "#ff8c00",
    "Fuera de control": "#c41e3a",
  };

  const filteredReports = useMemo(() => {
    const activeFilters: GravityType[] = [];
    if (controlado) activeFilters.push("Controlado");
    if (contenido) activeFilters.push("Contenido");
    if (activo) activeFilters.push("Activo");
    if (fueraControl) activeFilters.push("Fuera de control");
    if (activeFilters.length === 0) return reports;
    return reports.filter((r) => activeFilters.includes(r.nivel_gravedad?.nombre));
  }, [controlado, contenido, activo, fueraControl, reports]);

  const openSheet = (report: Report) => {
    setCurrentReport({
      id: report.id,
      title: report.nombre_lugar,
      date: new Date(report.fecha_hora).toLocaleString("es-BO"),
      status: report.nivel_gravedad?.nombre,
      color: report.nivel_gravedad?.color,
      latitude: report.ubicacion?.coordinates[1], // GeoJSON format: [longitude, latitude]
      longitude: report.ubicacion?.coordinates[0],
    });
    setSheetVisible(true);
  };

  const closeSheet = () => setSheetVisible(false);

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={fetchReports}
            colors={["#ff8c00", "#228b22", "#c41e3a"]}
            tintColor="#ff8c00"
          />
        }
      >
        {/* HEADER */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={openSidebar}>
            <Ionicons name="menu" size={32} color="#000" />
          </TouchableOpacity>

          <Text style={styles.title}>Incendios Reportados</Text>

          <View style={{ width: 32 }} />
        </View>

        {/* SWITCHES */}
        <View style={styles.switchRow}>
          <View style={styles.switchItem}>
            <Switch
              value={controlado}
              onValueChange={setControlado}
              trackColor={{ false: "#ccc", true: gravityColor.Controlado }}
              thumbColor="#fff"
            />
            <Text style={styles.switchLabel}>Controlado</Text>
          </View>

          <View style={styles.switchItem}>
            <Switch
              value={contenido}
              onValueChange={setContenido}
              trackColor={{ false: "#ccc", true: gravityColor.Contenido }}
              thumbColor="#fff"
            />
            <Text style={styles.switchLabel}>Contenido</Text>
          </View>

          <View style={styles.switchItem}>
            <Switch
              value={activo}
              onValueChange={setActivo}
              trackColor={{ false: "#ccc", true: gravityColor.Activo }}
              thumbColor="#fff"
            />
            <Text style={styles.switchLabel}>Activo</Text>
          </View>

          <View style={styles.switchItem}>
            <Switch
              value={fueraControl}
              onValueChange={setFueraControl}
              trackColor={{ false: "#ccc", true: gravityColor["Fuera de control"] }}
              thumbColor="#fff"
            />
            <Text style={styles.switchLabel}>Fuera de control</Text>
          </View>
        </View>

        {/* REPORTAR INCENDIO BUTTON */}
        <TouchableOpacity
          style={styles.reportButton}
          onPress={() => setReportModalVisible(true)}
        >
          <Ionicons name="add" size={24} color="#fff" />
          <Text style={styles.reportButtonText}>Reportar Incendio</Text>
        </TouchableOpacity>

        {/* LISTA DE REPORTES */}
        {(() => {
          const ReportCard: any = FireReportCard;
          return filteredReports.map((r) => (
            <ReportCard
              key={r.id}
              title={r.nombre_lugar}
              date={new Date(r.fecha_hora).toLocaleString("es-BO")}
              risk={r.nivel_gravedad?.nombre || "Desconocido"}
              color={r.nivel_gravedad?.color || "#ccc"}
              onPress={() => openSheet(r)}
            />
          ));
        })()}
      </ScrollView>

      <FireReportBottomSheet
        visible={sheetVisible}
        onClose={closeSheet}
        reportData={currentReport}
      />

      <ReportModal
        visible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        onSuccess={fetchReports}
      />
    </>
  );
};

export default Home;

/* ------------ ESTILOS ---------------- */
const styles = StyleSheet.create({
  container: {
    paddingTop: 80,
    paddingBottom: 40,
    backgroundColor: "#f1f1f1",
    alignItems: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "90%",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "95%",
    marginBottom: 25,
  },
  switchItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  switchLabel: {
    marginTop: 5,
    fontSize: 12,
    textAlign: "center",
  },
  reportButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007BFF",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginHorizontal: 20,
    marginBottom: 20,
    gap: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  reportButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
