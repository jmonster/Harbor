/**
 * Harbor media on the web: large files travel peer to peer as BitTorrent v2
 * torrents (harbor-media). The browser package lives in `public/hm/` and is
 * loaded once; it registers `/hm-sw.js`, which plays `/media/<infohash>/<path>`.
 */
export type Published = {
  infohash: string;
  info: Uint8Array;
  torrent: Uint8Array;
  files: string[];
};

export type HarborMedia = {
  ready: Promise<boolean>;
  publish(
    files: File[],
    name: string,
    onProgress?: (done: number, total: number) => void,
  ): Promise<Published>;
  seedTo(
    infohash: string,
    origins: string[],
    onPublished: (origin: string) => void,
  ): Promise<void>;
  watch(watch: {
    infohash: string;
    origin: string;
    info?: Uint8Array;
    authorKey?: string;
    duration?: { path: string; ms: number };
  }): Promise<void>;
  mediaUrl(infohash: string, path: string): string;
  /** The infohash (hex) of a post's info dictionary. */
  infohashOf(info: Uint8Array): string;
};

let loading: Promise<HarborMedia> | undefined;

export function harborMedia(): Promise<HarborMedia> | undefined {
  if (typeof document === 'undefined') return undefined;
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = '/hm/harbor-media.js';
    script.onload = () => {
      const api = (globalThis as { harborMedia?: HarborMedia }).harborMedia;
      if (api) api.ready.then(() => resolve(api), reject);
      else reject(new Error('harbor-media did not start'));
    };
    script.onerror = () => reject(new Error('harbor-media failed to load'));
    document.head.appendChild(script);
  });
  return loading;
}

/** Where a server's node serves `/media/*`: the server's own origin, through its reverse proxy. */
export function mediaOrigin(serverUrl: string): string {
  return new URL(serverUrl).origin;
}

export const mediaSupported = true;

/** Hashes a picked file into a torrent and seeds it from this tab. */
export async function publishMedia(media: {
  file?: File;
  name: string;
}): Promise<Published> {
  const hm = await harborMedia();
  if (!hm || !media.file) throw new Error('Media publishing is unavailable');
  return hm.publish([media.file], media.name);
}

/** Seeds to each server's node; `onPublished(origin)` once it holds every piece. */
export async function seedMedia(
  infohash: string,
  origins: string[],
  onPublished: (origin: string) => void,
) {
  const hm = await harborMedia();
  await hm?.seedTo(infohash, origins, onPublished);
}
