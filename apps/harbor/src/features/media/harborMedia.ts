/** Harbor media on native platforms comes with the native module; until then posts show their media as unavailable. */
import type { HarborMedia } from './harborMedia.web';

export type { HarborMedia, Published } from './harborMedia.web';

export function harborMedia(): Promise<HarborMedia> | undefined {
  return undefined;
}

export function mediaOrigin(serverUrl: string): string {
  return new URL(serverUrl).origin;
}

export const mediaSupported = false;
