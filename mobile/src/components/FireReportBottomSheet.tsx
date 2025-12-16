import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  Alert,
  Clipboard,
  Linking,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const { height } = Dimensions.get("window");
const MAX_SHEET_HEIGHT = height * 0.75; // Increased to 75% to show map

interface ReportData {
  id: string;
  title: string;
  date: string;
  status: string;
  color: string;
  latitude?: number;
  longitude?: number;
}

interface FireReportBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  reportData: ReportData | null;
}

const FireReportBottomSheet = ({ visible, onClose, reportData }: FireReportBottomSheetProps) => {
  const slideAnim = useRef(new Animated.Value(height)).current;
  const navigation = useNavigation<any>();

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? height - MAX_SHEET_HEIGHT : height,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const copyCoordinates = () => {
    if (reportData?.latitude && reportData?.longitude) {
      const coords = `${reportData.latitude}, ${reportData.longitude}`;
      Clipboard.setString(coords);
      Alert.alert("Coordenadas copiadas", `${coords}\n\nPuedes pegarlas en Google Maps`);
    }
  };

  const openTelegram = async () => {
    const telegramUrl = "https://t.me/+HURqAAca8zY3NGE5";
    try {
      const supported = await Linking.canOpenURL(telegramUrl);
      if (supported) {
        await Linking.openURL(telegramUrl);
      } else {
        Alert.alert("Error", "No se puede abrir Telegram");
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo abrir el enlace de Telegram");
    }
  };

  const openWhatsApp = async () => {
    const whatsappUrl = "https://chat.whatsapp.com/JbQKHw5hTtBHPQ7CNLtiGw";
    try {
      const supported = await Linking.canOpenURL(whatsappUrl);
      if (supported) {
        await Linking.openURL(whatsappUrl);
      } else {
        Alert.alert("Error", "No se puede abrir WhatsApp");
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo abrir el enlace de WhatsApp");
    }
  };

  const openChat = () => {
    if (!reportData) return;

    navigation.navigate('Chat', {
      reportId: reportData.id,
      reportTitle: reportData.title,
      reportDate: reportData.date,
      reportStatus: reportData.status,
      reportColor: reportData.color,
      latitude: reportData.latitude,
      longitude: reportData.longitude,
    });

    // Close the bottom sheet
    onClose();
  };

  if (!reportData) return null;

  const hasLocation = reportData.latitude !== undefined && reportData.longitude !== undefined;

  return (
    <>
      {/* OVERLAY OSCURO */}
      {visible && (
        <TouchableOpacity style={styles.overlay} onPress={onClose} />
      )}

      {/* BOTTOM SHEET */}
      <Animated.View
        style={[
          styles.sheet,
          { transform: [{ translateY: slideAnim }] },
        ]}
      >
        <ScrollView contentContainerStyle={styles.content}>

          {/* TÍTULO */}
          <Text style={styles.title}>{reportData.title}</Text>

          {/* SOCIAL BUTTONS */}
          <View style={styles.socialButtonsContainer}>
            <TouchableOpacity style={styles.socialButton} onPress={openTelegram}>
              <Ionicons name="paper-plane" size={24} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialButton} onPress={openWhatsApp}>
              <Ionicons name="logo-whatsapp" size={24} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialButton} onPress={openChat}>
              <Ionicons name="chatbubble-ellipses" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* MAPA */}
          {hasLocation && (
            <View style={styles.mapContainer}>
              <MapView
                style={styles.map}
                region={{
                  latitude: reportData.latitude!,
                  longitude: reportData.longitude!,
                  latitudeDelta: 0.05,
                  longitudeDelta: 0.05,
                }}
              >
                <Marker
                  coordinate={{
                    latitude: reportData.latitude!,
                    longitude: reportData.longitude!,
                  }}
                  title={reportData.title}
                  description={reportData.status}
                  pinColor={reportData.color}
                />
              </MapView>

              {/* BOTÓN COPIAR COORDENADAS */}
              <TouchableOpacity style={styles.copyButton} onPress={copyCoordinates}>
                <Ionicons name="copy-outline" size={18} color="#fff" />
                <Text style={styles.copyButtonText}>
                  Copiar coordenadas
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* CAMPOS */}
          <View style={styles.row}>
            <Text style={styles.label}>Fecha:</Text>
            <Text style={styles.value}>{reportData.date}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Estado:</Text>
            <Text style={[styles.value, { color: reportData.color }]}>
              {reportData.status}
            </Text>
          </View>

          {hasLocation && (
            <View style={styles.row}>
              <Text style={styles.label}>Coordenadas:</Text>
              <Text style={styles.value}>
                {reportData.latitude?.toFixed(6)}, {reportData.longitude?.toFixed(6)}
              </Text>
            </View>
          )}

          {/* BOTÓN CERRAR */}
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Cerrar</Text>
          </TouchableOpacity>
        </ScrollView>
      </Animated.View>
    </>
  );
};

export default FireReportBottomSheet;

/* 🎨 ESTILOS */
const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    zIndex: 10,
  },

  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    height: MAX_SHEET_HEIGHT,
    backgroundColor: "#fff",
    zIndex: 20,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingTop: 10,
    paddingHorizontal: 20,
  },

  content: {
    paddingBottom: 30,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 15,
  },

  socialButtonsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 15,
    marginBottom: 20,
  },

  socialButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#007BFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },

  mapContainer: {
    height: 200,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 20,
    position: "relative",
  },

  map: {
    width: "100%",
    height: "100%",
  },

  copyButton: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },

  copyButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },

  row: {
    flexDirection: "row",
    marginBottom: 10,
  },

  label: {
    width: 100,
    fontWeight: "700",
  },

  value: {
    flex: 1,
  },

  button: {
    backgroundColor: "#007BFF",
    marginTop: 20,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
});
