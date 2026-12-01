import { Text } from '@/src/common/components/primitives';
import { useRef } from 'react';
import { Pressable } from 'react-native';
import { useComposerStore } from '../hooks/useComposerStore';

/** Picks a video or audio file to publish peer to peer with the post. */
export function AttachVideoButton() {
  const input = useRef<HTMLInputElement>(null);
  const media = useComposerStore((s) => s.media);
  const setMedia = useComposerStore((s) => s.setMedia);
  return (
    <>
      <input
        ref={input}
        data-testid="composer-attach-video-input"
        type="file"
        accept="video/*,audio/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          setMedia(
            file ? { file, name: file.name, mimeType: file.type } : null,
          );
        }}
      />
      <Pressable
        testID="composer-attach-video"
        accessibilityRole="button"
        onPress={() => input.current?.click()}
      >
        <Text>{media ? media.name : 'Video'}</Text>
      </Pressable>
    </>
  );
}
