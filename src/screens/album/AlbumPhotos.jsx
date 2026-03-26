import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { FlashList } from '@shopify/flash-list';
import ImageView from 'react-native-image-viewing';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';

const AlbumPhotos = ({ route }) => {
  const [albumPhotos, setAlbumPhotos] = useState([]);
  const [hasNextPage, setHasNextPage] = useState();
  const [nextCursor, setNextCursor] = useState();
  const [visible, setIsVisible] = useState(false);
  const [imageIndex, setImageIndex] = useState();
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const albumName = route?.params?.album;

  useEffect(() => {
    getALbumPhotos();
  }, [albumName]);

  const getALbumPhotos = async () => {
    const data = await CameraRoll.getPhotos({
      first: 32,
      groupName: albumName,
    });
    console.warn('albumPhotos', data);

    setAlbumPhotos(data.edges);
    setNextCursor(data.page_info.end_cursor);
    setHasNextPage(data.page_info.has_next_page);
  };

  const loadMore = async () => {
    const data = await CameraRoll.getPhotos({
      first: 32,
      after: nextCursor,
      groupName: albumName,
    });

    setAlbumPhotos(prev => [...prev, ...data.edges]);
    setNextCursor(data.page_info.end_cursor);
    setHasNextPage(data.page_info.has_next_page);
  };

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

    console.log('Processed Paths:', cachedPaths);

    await Share.open({
      urls: cachedPaths,
      type: 'image/jpeg',
      failOnCancel: false,
    });
  };
  return (
    <View style={{ flex: 1, backgroundColor: 'black' }}>
      <View style={{ marginTop: 10, height: '100%' }}>
        <FlashList
          data={albumPhotos}
          numColumns={4}
          keyExtractor={item => item?.id}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              style={{ paddingVertical: 5 }}
              onPress={() => {
                if (selectionMode) {
                  // setSelectedImages(prev => [...prev, item.node.image.uri]);
                  toggleSelectionImage(item.node.image.uri);
                } else {
                  setImageIndex(index);
                  setIsVisible(true);
                }
              }}
              onLongPress={() => {
                setSelectionMode(true);
                // setSelectedImages(prev => [...prev, item.node.image.uri]);

                toggleSelectionImage(item.node.image.uri);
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
              {item?.node?.type === 'video/mp4' && (
                <View
                  style={{
                    position: 'absolute',
                    top: 35,
                    left: 25,
                  }}
                >
                  <Text style={{ color: 'white' }}>play</Text>
                </View>
              )}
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
          onPress={() => {
            shareFiles();
          }}
        >
          <Text style={{ fontSize: 20, color: 'white', fontWeight: 800 }}>
            Share
          </Text>
        </TouchableOpacity>
      )}
      <ImageView
        images={albumPhotos.map(p => ({ uri: p.node.image.uri }))}
        imageIndex={imageIndex}
        visible={visible}
        onRequestClose={() => setIsVisible(false)}
      />
    </View>
  );
};

export default AlbumPhotos;

const styles = StyleSheet.create({});
