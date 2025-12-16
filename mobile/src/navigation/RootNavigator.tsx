import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Welcome from '../screens/Welcome';
import Login from '../screens/Login';
import Courses from '../screens/Courses';
import TabNavigator from './TabNavigator';
import Profile from '../screens/Profile';
import CourseRegistration from "../screens/CourseRegistration";
import Chat from '../screens/Chat';


const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="Login" component={Login} />

      {/* INVITADO Y USUARIOS LOGUEADOS ENTRAN AQUÍ */}
      <Stack.Screen name="HomeTabs" component={TabNavigator} />
      <Stack.Screen name="Profile" component={Profile} />
      <Stack.Screen name="Courses" component={Courses} />
      <Stack.Screen name="CourseRegistration" component={CourseRegistration} />
      <Stack.Screen name="Chat" component={Chat} />
    </Stack.Navigator>
  );
}
