import { View, Image, StyleSheet, StatusBar, AppState, Linking, } from "react-native";
import React, { useEffect, useState } from 'react';

import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { initNotifications } from './src/helpers/notifeeNotifications';

import { navigationRef, replace } from './navigationRef';
import { AppProvider } from './src/context/AppContext';
import { SettingsProvider } from './src/context/SettingsContext';
import { requestTrackingPermissionsAsync } from "expo-tracking-transparency";

import PreviewScreen from './src/screens/PreviewScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import HomeScreen from './src/screens/HomeScreen';
import CreateGroupScreen from './src/screens/CreateGroupScreen';
import EditGroupScreen from './src/screens/EditGroupScreen';
import GroupDetailScreen from './src/screens/GroupDetailScreen';
import AddExpenseScreen from './src/screens/AddExpenseScreen';
import ActivityScreen from './src/screens/ActivityScreen';
import SettlementsScreen from './src/screens/SettlementsScreen';
import SettlementFlowScreen from './src/screens/SettlementFlowScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import GameScreen from './src/screens/GameScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const home = require("./assets/tab/home.png");
const activity = require("./assets/tab/activity.png");
const settle = require("./assets/tab/settle.png");
const game = require("./assets/tab/game.png");
const settings = require("./assets/tab/settings.png");

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size, focused }) => {
          let icon;
          let iconColor = focused ? '#009689' : '#6A7282'; 

          if (route.name === 'HomeTab') {
            icon = home;
          } else if (route.name === 'Activity') {
            icon = activity;
          } else if (route.name === 'Settlements') {
            icon = settle;
          } else if (route.name === 'Game') {
            icon = game;
          } else if (route.name === 'Settings') {
            icon = settings;
          }

          return (
            <View style={styles.iconWrapper}>
                <Image source={icon} style={[styles.icon, { tintColor: iconColor }]} />
            </View>
          ); 
        },
        tabBarActiveTintColor: '#34C759', 
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarShowLabel: true,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ headerShown: false, tabBarLabel: 'Home', }} />
      <Tab.Screen name="Activity" component={ActivityScreen} options={{ headerShown: false, tabBarLabel: 'Activity', }} />
      <Tab.Screen name="Settlements" component={SettlementsScreen} options={{ headerShown: false, tabBarLabel: 'Settie', }} />
      <Tab.Screen name="Game" component={GameScreen} options={{ headerShown: false, tabBarLabel: 'Game', }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ headerShown: false, tabBarLabel: 'Settings', }} />
    </Tab.Navigator>
  );
};

export default function App() {

  const getPermission = async () => {
    if (AppState.currentState === "active") {
      await requestTrackingPermissionsAsync();
    } else {
      setTimeout(() => getPermission(), 100);
    }
  };

  useEffect(() => {
    getPermission();
  }, []);

  useEffect(() => {
    initNotifications();
  }, []);

  useEffect(() => {
    const handleDeepLink = (url) => {
      if (!url || globalThis.__deeplinkRedirected) return;
  
      globalThis.__deeplinkRedirected = true;
      replace('Preview');
    };
  
    Linking.getInitialURL().then(handleDeepLink);
  
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url);
    });
  
    return () => subscription.remove();
  }, []);

  return (
    <SettingsProvider>
      <AppProvider>
        <NavigationContainer ref={navigationRef}>
          <StatusBar 
                barStyle="light-content" 
                backgroundColor="transparent" 
                translucent 
              />
          <Stack.Navigator initialRouteName="Preview">
            <Stack.Screen name="Preview" component={PreviewScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Home" component={TabNavigator} options={{ headerShown: false }} />
            <Stack.Screen name="CreateGroup" component={CreateGroupScreen} options={{ headerShown: false }} />
            <Stack.Screen name="EditGroup" component={EditGroupScreen} options={{ headerShown: false }} />
            <Stack.Screen name="GroupDetail" component={GroupDetailScreen} options={{ headerShown: false }} />
            <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ headerShown: false }} />
            <Stack.Screen name="SettlementFlow" component={SettlementFlowScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ headerShown: false }} />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SettingsProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#fff", 
    position: "absolute",
    height: 90,
  },
  iconWrapper: {
    marginTop: 40,
    alignItems: "center",
    justifyContent: "center",
    width: 100,
    height: 55,
    borderRadius: 80
  },
  icon: {
    resizeMode: "contain",
    marginBottom: 30,
    color: '#7B7B7D'
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    color: '#99A1AF'
  },
});
