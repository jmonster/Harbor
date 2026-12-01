import { requireNativeModule } from 'expo-modules-core';

export type NativePublished = {
  infohash: string;
  info: string;
  files: string[];
};

type HarborMediaNative = {
  start(storeDir: string): void;
  publish(paths: string[], name: string): Promise<NativePublished>;
  seedTo(infohash: string, origins: string[]): void;
  watch(
    infoBase64: string,
    origins: string[],
    path: string,
    durationMs: number,
  ): string;
  mediaUrl(infohash: string, path: string): string;
  setPlayhead(
    infohash: string,
    path: string,
    seconds: number,
    durationSeconds: number,
  ): void;
  addListener(
    event: 'onPublished',
    listener: (event: { infohash: string; origin: string }) => void,
  ): { remove(): void };
};

export default requireNativeModule<HarborMediaNative>('HarborMedia');
