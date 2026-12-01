import type { v2 } from '@polycentric/react-native-sdk';
import { DEFAULT_SEED_SERVERS } from '@/src/common/lib/polycentric-hooks/PolycentricProvider';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useMemo } from 'react';
import { mediaOrigin, nativeMedia } from './harborMedia';

/**
 * Plays a post's media on iOS and Android: the platform player reads a
 * loopback URL that the native node answers with bytes verified against the
 * post's signed Merkle roots.
 */
export function MediaPlayer({
  media,
}: {
  media: v2.Media;
  authorKey: Uint8Array;
}) {
  const file =
    media.files.find((f) => f.role === 'stream') ??
    media.files.find((f) => f.role === 'original');
  const watched = useMemo(() => {
    if (!file) return undefined;
    const origins = [...new Set(DEFAULT_SEED_SERVERS.map(mediaOrigin))];
    return nativeMedia.watch(
      media.info,
      origins,
      file.path,
      Number(file.durationMs),
    );
  }, [media, file]);
  const player = useVideoPlayer(watched?.url ?? null, (p) => {
    p.timeUpdateEventInterval = 1;
  });
  useEffect(() => {
    if (!watched || !file) return;
    const sub = player.addListener('timeUpdate', ({ currentTime }) =>
      nativeMedia.setPlayhead(
        watched.infohash,
        file.path,
        currentTime,
        player.duration,
      ),
    );
    return () => sub.remove();
  }, [player, watched, file]);
  if (!file || !watched) return null;
  return (
    <VideoView
      testID="post-media"
      player={player}
      nativeControls
      style={{
        width: '100%',
        aspectRatio:
          file.width && file.height ? file.width / file.height : 16 / 9,
        borderRadius: 8,
      }}
    />
  );
}
