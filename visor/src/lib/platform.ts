import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Preferences } from '@capacitor/preferences';
import { registerNativeStorageAdapter } from './storage';

export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function initNativeStorageBridge(): void {
  if (!isNativePlatform()) return;
  registerNativeStorageAdapter({
    get: async (key: string) => {
      const { value } = await Preferences.get({ key });
      return value;
    },
    set: async (key: string, value: string) => {
      await Preferences.set({ key, value });
    },
  });
}

export function subscribeAndroidBackButton(onBack: () => boolean): () => void {
  if (!isNativeAndroid()) return () => {};
  let removed = false;
  let cleanupHandle: { remove: () => Promise<void> } | null = null;

  void CapacitorApp.addListener('backButton', () => {
    const handled = onBack();
    if (!handled) {
      void CapacitorApp.exitApp();
    }
  }).then((handle) => {
    if (removed) {
      void handle.remove();
    } else {
      cleanupHandle = handle;
    }
  });

  return () => {
    removed = true;
    if (cleanupHandle) {
      void cleanupHandle.remove();
    }
  };
}
