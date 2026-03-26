import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { FlashList } from '@shopify/flash-list';
import ImageView from 'react-native-image-viewing';
import Share from 'react-native-share';

import RNFS from 'react-native-fs';
const Photo = () => {
  const [photos, setPhotos] = useState([]);
  console.warn('photos', photos);
  const [visible, setIsVisible] = useState(false);
  const [imageIndex, setImageIndex] = useState();
  const [hasNextPage, setHasNextPage] = useState(false);
  const [nextCursor, setNextCursor] = useState();

  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);

  useEffect(() => {
    const check = async () => {
      const status = await hasPermission();
      // console.warn('status', status);
    };
    check();
    getPhotosFromlocal();
  }, []);

  const hasPermission = async () => {
    const permission =
      Platform.Version >= 33
        ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
        : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

    const alreadyGranted = await PermissionsAndroid.check(permission);
    if (alreadyGranted) return true;

    const status = await PermissionsAndroid.request(permission);

    return status === PermissionsAndroid.RESULTS.GRANTED;
  };

  const getPhotosFromlocal = async () => {
    const data = await CameraRoll.getPhotos({ first: 32, assetType: 'Photos' });
    setPhotos(data.edges);
    // console.warn('Photos', data);
    setHasNextPage(data.page_info.has_next_page);
    setNextCursor(data.page_info.end_cursor);
  };

  const loadMore = async () => {
    const data = await CameraRoll.getPhotos({
      first: 40,
      after: nextCursor,
      assetType: 'Photos',
    });

    setPhotos(prev => [...prev, ...data.edges]);
    setNextCursor(data.page_info.end_cursor);
    setHasNextPage(data.page_info.has_next_page);
  };
  console.warn('selected images', selectedImages);

  const toggleSelectionImage = uri => {
    const status = selectedImages.includes(uri);
    if (status) {
      const newData = selectedImages.filter(item => item !== uri);
      setSelectedImages(newData);

      if (newData.length == 0) setSelectionMode(false);
      console.log(
        'toggleSelection function called .. uri exist',
        selectedImages,
      );
    } else {
      setSelectedImages(prev => [...prev, uri]);
      console.warn('toggleSelection called uri not exits', selectedImages);
    }
  };

  const getCachedImage = async uri => {
    const filename = `shared_img_${Date.now()}_${Math.random()}.jpg`;
    const localPath = `${RNFS.CachesDirectoryPath}/${filename}`;

    if (uri.startsWith('content://')) {
      await RNFS.copyFile(uri, localPath);
    }
    return `file://${localPath}`;
  };

  const shareFiles = async () => {
    console.log('Selected images:', selectedImages);

    const cachedPaths = await Promise.all(
      selectedImages.map(uri => getCachedImage(uri)),
    );


    await Share.open({
      urls: cachedPaths,
      type: 'image/jpeg',
      failOnCancel: false,
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'black' }}>
      <View style={{ marginTop: 10, height: '100%', position: 'relative' }}>
        <FlashList
          data={photos}
          numColumns={4}
          keyExtractor={item => item?.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          onEndReachedThreshold={0.5}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              style={{ paddingVertical: 5 }}
              onLongPress={() => {
                setSelectionMode(true);
                // setSelectedImages(prev => [...prev, item.node.image.uri]);

                toggleSelectionImage(item.node.image.uri);
              }}
              onPress={() => {
                if (selectionMode) {
                  // setSelectedImages(prev => [...prev, item.node.image.uri]);
                  toggleSelectionImage(item.node.image.uri);
                } else {
                  setImageIndex(index);
                  setIsVisible(true);
                }
              }}
            >
              <Image
                source={{ uri: item.node.image.uri }}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 10,
                  position: 'relative',
                }}
              ></Image>
              {selectedImages.includes(item.node.image.uri) && (
                <View
                  style={{
                    position: 'absolute',
                    right: 20,
                    top: 10,
                    backgroundColor: 'white',
                    borderRadius: 50,
                    width: 20,
                    height: 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      padding: 2,
                    }}
                  >
                    ✔️
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
          onEndReached={() => hasNextPage && loadMore()}
        ></FlashList>
      </View>

      {selectionMode && (
        <TouchableOpacity
          style={{
            width: 100,
            padding: 10,
            backgroundColor: '#A5D6A7',
            position: 'absolute',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 10,
            bottom: 40,
            left: 150,
            elevation: 400,
          }}
          activeOpacity={0.8}
          onPress={() => shareFiles()}
        >
          <Text style={{ fontSize: 20, color: 'white', fontWeight: 800 }}>
            Share
          </Text>
        </TouchableOpacity>
      )}
      <ImageView
        images={photos.map(p => ({ uri: p.node.image.uri }))}
        imageIndex={imageIndex}
        visible={visible}
        onRequestClose={() => setIsVisible(false)}
      />
    </View>
  );
};

export default Photo;

const styles = StyleSheet.create({});
