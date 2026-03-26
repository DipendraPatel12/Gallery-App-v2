import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
const Tab = createMaterialTopTabNavigator();

import Album from '../screens/album/Album';
import Photo from '../screens/photo/Photo';
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: { backgroundColor: '#455A64' },
        tabBarIndicatorStyle: {
          height: 50,
          backgroundColor: '#A5D6A7',
          marginHorizontal: 20,
          borderRadius: 10,
        },
        tabBarActiveTintColor: 'white',
        tabBarInactiveTintColor: '#A5D6A7',
        tabBarLabelStyle: {
          fontWeight: 800,
        },
      }}
    >
      <Tab.Screen name="Photo" component={Photo}></Tab.Screen>
      <Tab.Screen name="Album" component={Album}></Tab.Screen>
    </Tab.Navigator>
  );
};

export default TabNavigator;

const styles = StyleSheet.create({});
