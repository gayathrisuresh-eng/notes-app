import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

const DIR_NAME = 'note-images';
const isWeb = Platform.OS === 'web';
const fs = () => require('expo-file-system');

function getDir() {
  const { Directory, Paths } = fs();
  const dir = new Directory(Paths.document, DIR_NAME);
  if (!dir.exists) dir.create();
  return dir;
}

// Stored value -> real uri to show in <Image>
export function resolveImageUri(value) {
  if (!value) return null;
  if (isWeb || value.includes('://') || value.startsWith('data:')) return value;
  const { File } = fs();
  return new File(getDir(), value).uri;
}

async function saveToAppStorage(uri) {
  if (isWeb) return uri;
  try {
    const { File } = fs();
    const match = uri.match(/\.([a-zA-Z0-9]{3,4})(?:\?|$)/);
    const ext = match ? match[1] : 'jpg';
    const name = `${Date.now()}-${Math.floor(Math.random() * 100000)}.${ext}`;
    await new File(uri).copy(new File(getDir(), name));
    return name;
  } catch (e) {
    console.log('Could not copy image', e);
    return uri; // fall back to the original uri
  }
}

export async function pickImages() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: 5,
    quality: 0.7,
  });
  if (result.canceled) return [];
  return Promise.all(result.assets.map((a) => saveToAppStorage(a.uri)));
}

export async function takePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert('Camera is off', 'Allow camera access in your phone settings to take photos.');
    return [];
  }
  const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
  if (result.canceled) return [];
  return Promise.all(result.assets.map((a) => saveToAppStorage(a.uri)));
}

// Only deletes files that this app created
export function deleteImage(value) {
  if (isWeb || !value || value.includes('://')) return;
  try {
    const { File } = fs();
    const file = new File(getDir(), value);
    if (file.exists) file.delete();
  } catch (e) {
    console.log('Delete image error', e);
  }
}