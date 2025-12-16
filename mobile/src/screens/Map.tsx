import React, { useState, useEffect, useRef } from "react";
import * as Location from "expo-location";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import MapView, { Marker, UrlTile, Region } from "react-native-maps";
// ...existing code...
import { getHotspots, getReports } from '../services/reportService';
import api from '../services/Api';
import { Ionicons } from "@expo/vector-icons";
import { useSidebar } from "../context/SidebarContext";
import SlideReportPanel from "../components/SlideReportPanel";
import SlideBrigadasPanel from "../components/SlideBrigadasPanel";

const Map = () => {
  const { openSidebar } = useSidebar();

  const [panelVisible, setPanelVisible] = useState(true);
  const togglePanel = () => setPanelVisible(!panelVisible);

  const [brigadaPanelVisible, setBrigadaPanelVisible] = useState(false);
  const toggleBrigadaPanel = () => setBrigadaPanelVisible(!brigadaPanelVisible);

  const mapRef = useRef<MapView>(null);

  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  const [currentRegion, setCurrentRegion] = useState<Region | null>(null);

  // Obtener ubicación del usuario
  useEffect(() => {
    const getLocation = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") return;

      const loc = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    };

    getLocation();
  }, []);

  // Recentrar mapa a ubicación actual
  const recenterMap = () => {
    if (!userLocation) return;

    mapRef.current?.animateToRegion(
      {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      },
      300
    );
  };

  // Zoom In
  const zoomIn = () => {
    if (!currentRegion) return;

    mapRef.current?.animateToRegion(
      {
        ...currentRegion,
        latitudeDelta: currentRegion.latitudeDelta / 2,
        longitudeDelta: currentRegion.longitudeDelta / 2,
      },
      200
    );
  };

  // Zoom Out
  const zoomOut = () => {
    if (!currentRegion) return;

    mapRef.current?.animateToRegion(
      {
        ...currentRegion,
        latitudeDelta: currentRegion.latitudeDelta * 2,
        longitudeDelta: currentRegion.longitudeDelta * 2,
      },
      200
    );
  };

  // Reportes reales desde la API
  type ApiReport = {
    id: string;
    nombre_lugar: string;
    ubicacion?: {
      type: string;
      coordinates: [number, number];
    };
    nivel_gravedad: {
      nombre: string;
      color: string;
    };
  };

  type Report = {
    id: string;
    title: string;
    level: string;
    color: string;
    latitude?: number;
    longitude?: number;
  };

  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    getReports().then((apiReports: ApiReport[]) => {
      const transformedReports = apiReports.map((r) => ({
        id: r.id,
        title: r.nombre_lugar,
        level: r.nivel_gravedad?.nombre || 'Desconocido',
        color: r.nivel_gravedad?.color || '#ccc',
        latitude: r.ubicacion?.coordinates[1],
        longitude: r.ubicacion?.coordinates[0],
      }));
      setReports(transformedReports);
    });
  }, []);

  // Hotspots NASA FIRMS
  type Hotspot = {
    id: string;
    latitude: number;
    longitude: number;
    confidence: string | number;
    acq_date: string;
    acq_time: string;
    bright_ti4: number;
    bright_ti5?: number;
    frp: number;
    created_at?: string;
    updated_at?: string;
  };
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  useEffect(() => {
    getHotspots().then(setHotspots);
  }, []);

  // Color por confianza
  const getConfidenceColor = (confidence: string | number) => {
    const val = typeof confidence === 'string' ? parseInt(confidence) : confidence;
    if (val >= 80) return '#ff4d4d'; // Alta
    if (val >= 50) return '#ffc107'; // Media
    return '#00bcd4'; // Baja
  };

  // Componente marcador circular grande
  const HotspotMarker = ({ color, size = 32, children }: { color: string; size?: number; children?: React.ReactNode }) => (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        borderWidth: 2,
        borderColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
        elevation: 4,
      }}
    >
      {children}
    </View>
  );

  // Brigades from API
  type Brigade = {
    id: string;
    teamName: string;
    leaderName: string;
    leaderContact: string;
    latitude?: number;
    longitude?: number;
  };

  const [brigadas, setBrigadas] = useState<Brigade[]>([]);

  useEffect(() => {
    const fetchBrigades = async () => {
      try {
        const response = await fetch(`${api.defaults.baseURL}/v1/equipos/desplegados`);
        const data = await response.json();

        // Transform API data to match component interface
        const transformedBrigades = data.map((equipo: any) => ({
          id: equipo.id,
          teamName: equipo.nombre_equipo || 'Sin nombre',
          leaderName: `${equipo.lider?.nombre || ''} ${equipo.lider?.apellido || ''}`.trim() || 'Sin líder asignado',
          leaderContact: equipo.lider?.telefono || 'Sin contacto',
          latitude: equipo.ubicacion?.latitud,
          longitude: equipo.ubicacion?.longitud,
        }));

        setBrigadas(transformedBrigades);
      } catch (error) {
        console.error('Error fetching brigades:', error);
        setBrigadas([]);
      }
    };

    fetchBrigades();
  }, []);

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={openSidebar}>
          <Ionicons name="menu" size={32} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Mapa de Incendios</Text>

        <View style={{ width: 32 }} />
      </View>

      {/* PANEL LATERAL - REPORTES */}
      <SlideReportPanel
        visible={panelVisible}
        onToggle={togglePanel}
        reports={reports}
      />

      {/* PANEL LATERAL - BRIGADAS */}
      <SlideBrigadasPanel
        visible={brigadaPanelVisible}
        onToggle={toggleBrigadaPanel}
        brigades={brigadas}
      />

      {/* MAPA */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: -17.78,
          longitude: -63.18,
          latitudeDelta: 1.5,
          longitudeDelta: 1.5,
        }}
        onRegionChangeComplete={(region) => setCurrentRegion(region)}
      >
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
        />


        {/* Markers de reportes reales desde API */}
        {reports
          .filter((r) => r.latitude && r.longitude)
          .map((r) => (
            <Marker
              key={r.id}
              coordinate={{
                latitude: r.latitude!,
                longitude: r.longitude!,
              }}
              title={r.title}
              description={`Nivel: ${r.level}`}
              pinColor={r.color}
            />
          ))}

        {/* Markers de focos de calor NASA FIRMS */}
        {hotspots.map((foco) => (
          <Marker
            key={foco.id}
            coordinate={{
              latitude: foco.latitude,
              longitude: foco.longitude,
            }}
            title={"🔥 Foco de Calor"}
            description={
              `Confianza: ${foco.confidence}%\n` +
              `FRP: ${foco.frp} MW\n` +
              `Brillo TI4: ${foco.bright_ti4} K\n` +
              `Fecha: ${foco.acq_date}\nHora: ${foco.acq_time}`
            }
          >
            <HotspotMarker color={getConfidenceColor(foco.confidence)} size={38}>
              <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 14 }}>
                {typeof foco.confidence === 'string' ? foco.confidence : String(foco.confidence)}
              </Text>
            </HotspotMarker>
          </Marker>
        ))}

        {/* Ubicación del usuario */}
        {userLocation && (
          <Marker
            coordinate={userLocation}
            title="Tu ubicación"
            pinColor="blue"
          />
        )}

        {/* Brigades deployed */}
        {brigadas
          .filter((b) => b.latitude && b.longitude)
          .map((brigade) => (
            <Marker
              key={brigade.id}
              coordinate={{
                latitude: brigade.latitude!,
                longitude: brigade.longitude!,
              }}
              title={brigade.teamName}
              description={`Líder: ${brigade.leaderName}\nContacto: ${brigade.leaderContact}`}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: '#4b545c',
                  borderWidth: 3,
                  borderColor: '#fff',
                  justifyContent: 'center',
                  alignItems: 'center',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.4,
                  shadowRadius: 3,
                  elevation: 5,
                }}
              >
                <Ionicons name="people" size={22} color="#fff" />
              </View>
            </Marker>
          ))}
      </MapView>

      {/* BOTONES FLOATING */}
      <View style={styles.mapControls}>
        <TouchableOpacity style={styles.controlBtn} onPress={recenterMap}>
          <Ionicons name="locate" size={22} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlBtn} onPress={zoomIn}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlBtn} onPress={zoomOut}>
          <Ionicons name="remove" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

    </View>
  );
};

export default Map;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f3f3",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 10,
    backgroundColor: "#fafafa",
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
  },
  map: {
    flex: 1,
  },
  mapControls: {
    position: "absolute",
    top: 120, // debajo del header
    right: 15,
    gap: 12,
    zIndex: 999,
  },
  controlBtn: {
    backgroundColor: "#4b545c",
    padding: 10,
    borderRadius: 50,
    elevation: 4,
  },
});
