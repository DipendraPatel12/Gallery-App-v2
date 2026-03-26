import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
const Stack = createNativeStackNavigator();
import TabNavigator from './TabNavigator';
import { useNavigation } from '@react-navigation/native';

import Camera from '../screens/camera/CameraScreen';
import AlbumPhotos from '../screens/album/AlbumPhotos';

const StackNavigator = () => {
  const navigation = useNavigation();
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Main"
        component={TabNavigator}
        options={{
          headerTitle: 'Pictoria',
          headerTintColor: 'white',
          headerStyle: { backgroundColor: 'black' },

          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.navigate('Camera')}>
              <Text style={{ fontSize: 25 }}>📷</Text>
            </TouchableOpacity>
          ),
        }}
      ></Stack.Screen>

      <Stack.Screen
        name="Camera"
        component={Camera}
        options={{ headerShown: false }}
      ></Stack.Screen>

      <Stack.Screen
        name="AlbumPhotos"
        component={AlbumPhotos}
        options={({ route }) => ({
          headerTitle: route?.params?.album,
          headerTintColor: 'white',
          headerStyle: { backgroundColor: 'black' },
        })}
      ></Stack.Screen>
    </Stack.Navigator>
  );
};

export default StackNavigator;

const styles = StyleSheet.create({});
