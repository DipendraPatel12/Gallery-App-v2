import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { FlashList } from '@shopify/flash-list';
const Album = ({ navigation }) => {
  const [album, setAlbum] = useState([]);

  useEffect(() => {
    const getAlbumsFromlocal = async () => {
      const albumData = await CameraRoll.getAlbums({ assetType: 'All' });

      const dataWiththumbNail = await Promise.all(
        albumData.map(async album => {
          const photo = await CameraRoll.getPhotos({
            first: 1,
            groupName: album.title,
            assetType: 'All',
          });

          return {
            ...album,
            thumbNail: photo?.edges[0]?.node?.image?.uri || '',
          };
        }),
      );

      console.warn('thumb', dataWiththumbNail);
      setAlbum(dataWiththumbNail);
      console.warn('album', albumData);
    };
    getAlbumsFromlocal();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: 'black', paddingHorizontal: 30 }}>
      <View
        style={{
          marginTop: 10,
          height: '100%',
          paddingHorizontal: 5,
          paddingVertical: 5,
        }}
      >
        <FlashList
          data={album}
          numColumns={2}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              style={{
                width: 140,
                height: 170,
                borderWidth: 1,
                borderColor: 'white',

                borderRadius: 10,
                marginTop: 20,
                justifyContent: 'flex-end',
                marginRight: 20,
              }}
              onPress={() =>
                navigation.navigate('AlbumPhotos', { album: item?.title })
              }
            >
              <Image
                source={{ uri: item?.thumbNail }}
                style={{
                  width: '100%',
                  height: 120,
                  borderTopLeftRadius: 10,
                  borderTopRightRadius: 10,
                }}
                resizeMode="cover"
              ></Image>

              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: 10,
                  backgroundColor: '#607D8B',
                  padding: 5,
                  elevation: 1,
                }}
              >
                <Text style={{ color: 'white', fontWeight: 800 }}>
                  {item?.title}
                </Text>
                <Text style={{ color: 'white', fontWeight: 700 }}>
                  {item.count}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        ></FlashList>
      </View>
    </View>
  );
};

export default Album;

const styles = StyleSheet.create({});
