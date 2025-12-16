import React, { createContext, useContext, useState } from "react";
import { navigate } from "../navigation/navigationRef";

const SidebarContext = createContext<any>(null);

export const SidebarProvider = ({ children }: any) => {
  const [isOpen, setIsOpen] = useState(false);

  const openSidebar = () => setIsOpen(true);
  const closeSidebar = () => setIsOpen(false);

  const goTo = (screen: string) => {
    setIsOpen(false);

    // Handle nested tab screens
    const tabScreens = ['Cursos', 'Mapa', 'Reportes'];
    if (tabScreens.includes(screen)) {
      navigate('HomeTabs', { screen });
    } else {
      navigate(screen);
    }
  };

  return (
    <SidebarContext.Provider
      value={{ isOpen, openSidebar, closeSidebar, goTo }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

export const useSidebar = () => useContext(SidebarContext);
