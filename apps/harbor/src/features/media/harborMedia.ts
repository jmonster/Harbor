/**
 * Harbor media on iOS and Android: the harbor-media native module (hm-ffi
 * through uniffi) publishes media until each server's node holds every
 * piece, and serves posts to the platform player on a loopback URL.
 */
import { Paths } from 'expo-file-system';
import HarborMediaNative from '@/modules/harbor-media';

export type Published = { infohash: string; info: Uint8Array; files: string[] };

const toBase64 = (bytes: Uint8Array) => {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
};
const fromBase64 = (text: string) =>
  Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

let started = false;
function native() {
  if (!started) {
    HarborMediaNative.start(`${Paths.cache.uri}harbor-media`);
    started = true;
  }
  return HarborMediaNative;
}

export const nativeMedia = {
  /** Hashes local files (file:// URIs) into a torrent and holds them for seeding. */
  async publish(uris: string[], name: string): Promise<Published> {
    const p = await native().publish(uris, name);
    return { infohash: p.infohash, info: fromBase64(p.info), files: p.files };
  },
  /** Seeds to each server's node; `onPublished(origin)` once that node holds every piece. */
  seedTo(
    infohash: string,
    origins: string[],
    onPublished: (origin: string) => void,
  ) {
    const subscription = native().addListener('onPublished', (event) => {
      if (event.infohash === infohash) onPublished(event.origin);
    });
    native().seedTo(infohash, origins);
    return () => subscription.remove();
  },
  /** Opens a post's swarm; returns the loopback URL the player reads. */
  watch(
    info: Uint8Array,
    origins: string[],
    path: string,
    durationMs: number,
  ): { infohash: string; url: string } {
    const infohash = native().watch(toBase64(info), origins, path, durationMs);
    return { infohash, url: native().mediaUrl(infohash, path) };
  },
  setPlayhead(
    infohash: string,
    path: string,
    seconds: number,
    durationSeconds: number,
  ) {
    native().setPlayhead(infohash, path, seconds, durationSeconds);
  },
};

export function harborMedia(): undefined {
  return undefined;
}

export function mediaOrigin(serverUrl: string): string {
  return new URL(serverUrl).origin;
}

export const mediaSupported = true;

/** Hashes a picked file into a torrent and holds it for seeding. */
export async function publishMedia(media: {
  uri?: string;
  name: string;
}): Promise<Published> {
  if (!media.uri) throw new Error('No file to publish');
  return nativeMedia.publish([media.uri], media.name);
}

/** Seeds to each server's node; `onPublished(origin)` once it holds every piece. */
export async function seedMedia(
  infohash: string,
  origins: string[],
  onPublished: (origin: string) => void,
) {
  nativeMedia.seedTo(infohash, origins, onPublished);
}
