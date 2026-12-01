import type { v2 } from '@polycentric/react-native-sdk';
import { Text } from 'react-native';

/** Native playback arrives with the harbor-media native module. */
export function MediaPlayer(_props: {
  media: v2.Media;
  authorKey: Uint8Array;
}) {
  return <Text>Video</Text>;
}
