import { Text } from '@/src/common/components/primitives';
import * as ImagePicker from 'expo-image-picker';
import { Pressable } from 'react-native';
import { useComposerStore } from '../hooks/useComposerStore';

/** Picks a video from the library to publish peer to peer with the post. */
export function AttachVideoButton() {
  const media = useComposerStore((s) => s.media);
  const setMedia = useComposerStore((s) => s.setMedia);
  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsEditing: false,
      quality: 1,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (!asset) return;
    setMedia({
      uri: asset.uri,
      name: asset.fileName ?? asset.uri.slice(asset.uri.lastIndexOf('/') + 1),
      mimeType: asset.mimeType ?? 'video/mp4',
      width: asset.width,
      height: asset.height,
      durationMs: asset.duration ?? 0,
    });
  };
  return (
    <Pressable
      testID="composer-attach-video"
      accessibilityRole="button"
      accessibilityLabel="Attach video"
      onPress={() => void pick()}
    >
      <Text>{media ? media.name : 'Video'}</Text>
    </Pressable>
  );
}
