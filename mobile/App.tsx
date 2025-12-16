import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./src/navigation/RootNavigator";
import { SidebarProvider } from "./src/context/SidebarContext";
import { AuthProvider } from "./src/context/AuthContext";
import Sidebar from "./src/components/Sidebar";
import { navigationRef } from "./src/navigation/navigationRef";

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer ref={navigationRef}>
        <SidebarProvider>
          <StatusBar style="light" />
          <RootNavigator />
          <Sidebar />
        </SidebarProvider>
      </NavigationContainer>
    </AuthProvider>
  );
}
