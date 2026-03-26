import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Alert,
  StyleSheet,
  Button,
  TouchableOpacity,
} from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
export default function CameraScreen() {
  const device = useCameraDevice('back');
  console.log('Devices:', device);

  const camera = useRef(null);
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    const checkPermission = async () => {
      let status = await Camera.getCameraPermissionStatus();
      if (status !== 'granted') {
        status = await Camera.requestCameraPermission();
      }

      setHasPermission(status === 'granted');
    };

    checkPermission();
  }, []);

  if (!device || !hasPermission) {
    return <View style={{ flex: 1, backgroundColor: 'black' }} />;
  }

  const takePhoto = async () => {
    if (!camera.current) return;

    const photo = await camera.current.takePhoto();

    const saved = await CameraRoll.saveAsset(`file://${photo.path}`, {
      type: 'photo',
    });

    Alert.alert('Photo Saved!');
  };

  return (
    <View style={{ flex: 1 }}>
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        photo={true}
        isActive={true}
      />

      <TouchableOpacity
        style={{
          position: 'absolute',
          bottom: 80,
          alignSelf: 'center',
          width: 70,
          height: 70,
          borderRadius: 50,
          backgroundColor: '#E0E0E0',
        }}
        onPress={takePhoto}
      ></TouchableOpacity>
    </View>
  );
}
