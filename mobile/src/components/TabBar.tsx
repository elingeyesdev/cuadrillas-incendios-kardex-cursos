import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  state: any;
  descriptors: any;
  navigation: any;
}

const TabBar = ({ state, descriptors, navigation }: Props) => {
  return (
    <View style={styles.container}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined ? options.tabBarLabel :
            options.title !== undefined ? options.title : route.name;

        const isFocused = state.index === index;

        // ÍCONOS personalizados por pantalla
        const iconName =
          route.name === "Reportes" ? "document-text-outline" :
            route.name === "Cursos" ? "newspaper-outline" :
              "map-outline";

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            onPress={() => navigation.navigate(route.name)}
            style={[styles.tabItem, isFocused && styles.activeTab]}
          >
            <Ionicons
              name={iconName}
              size={28}
              color={isFocused ? "#fff" : "#4b545c"}
            />
            <Text
              style={[styles.tabLabel, isFocused && styles.activeLabel]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default TabBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#F2F2F2",
    justifyContent: "space-around",

    paddingVertical: 10,
    paddingBottom: 25, // ← Ajusta esto para BAJAR o SUBIR la barra
    // métele 10px más si quieres bajarla

    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,

    position: "absolute",
    bottom: 0,   // ← POSICIÓN EXACTA DE LA NAVBAR
    left: 0,
    right: 0,
    elevation: 10,
  },

  tabItem: {
    width: 110,
    height: 80,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "#4b545c",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F2F2F2",
  },

  activeTab: {
    backgroundColor: "#4b545c",
    borderColor: "#4b545c",
  },

  tabLabel: {
    marginTop: 4,
    color: "#4b545c",
    fontSize: 14,
    fontWeight: "500",
  },

  activeLabel: {
    color: "#fff",
  },
});
