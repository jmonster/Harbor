import type { v2 } from '@polycentric/react-native-sdk';
import { DEFAULT_SERVER } from '@/src/common/lib/polycentric-hooks';
import { useEffect, useState } from 'react';
import { harborMedia, mediaOrigin } from './harborMedia';

const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/**
 * Plays a post's media through harbor-media: the `<video>` reads
 * `/media/<infohash>/<path>`, which the service worker answers with bytes
 * verified against the post's signed Merkle roots.
 */
export function MediaPlayer({
  media,
  authorKey,
}: {
  media: v2.Media;
  authorKey: Uint8Array;
}) {
  const [src, setSrc] = useState<string>();
  const file =
    media.files.find((f) => f.role === 'stream') ??
    media.files.find((f) => f.role === 'original');
  useEffect(() => {
    if (!file) return;
    let live = true;
    (async () => {
      const hm = await harborMedia();
      if (!hm || !live) return;
      const infohash = hm.infohashOf(media.info);
      await hm.watch({
        infohash,
        origin: mediaOrigin(DEFAULT_SERVER),
        info: media.info,
        authorKey: hex(authorKey),
        duration: file.durationMs
          ? { path: file.path, ms: Number(file.durationMs) }
          : undefined,
      });
      if (live) setSrc(hm.mediaUrl(infohash, file.path));
    })().catch((error) => console.warn('harbor-media', error));
    return () => {
      live = false;
    };
  }, [media, file, authorKey]);
  if (!file) return null;
  return (
    // biome-ignore lint/a11y/useMediaCaption: user media carries no caption track
    <video
      data-testid="post-media"
      controls
      playsInline
      preload="metadata"
      src={src}
      style={{
        width: '100%',
        borderRadius: 8,
        background: '#000',
        aspectRatio:
          file.width && file.height
            ? `${file.width} / ${file.height}`
            : '16 / 9',
      }}
    />
  );
}
