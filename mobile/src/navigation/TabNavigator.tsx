import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import Home from "../screens/Home";
import Courses from "../screens/Courses";
import Map from "../screens/Map";
import Profile from "../screens/Profile";
import TabBar from "../components/TabBar";
import Sidebar from "../components/Sidebar";

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <>
      {/* TABS */}
      <Tab.Navigator
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tab.Screen name="Reportes" component={Home} />
        <Tab.Screen name="Cursos" component={Courses} />
        <Tab.Screen name="Mapa" component={Map} />
      </Tab.Navigator>

      {/* SIDEBAR (SE RENDERIZA ENCIMA DE TODO) */}
      <Sidebar />
    </>
  );
};

export default TabNavigator;
