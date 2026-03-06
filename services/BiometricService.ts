import AsyncStorage from "@react-native-async-storage/async-storage";

const keyFor = (uid: string) => `biometrics:status:${uid}`;

export type BiometricsStatus = "enabled" | "skipped" | null;

export const BiometricService = {
  async getStatus(uid: string): Promise<BiometricsStatus> {
    const v = await AsyncStorage.getItem(keyFor(uid));
    if (v === "enabled" || v === "skipped") return v;
    return null;
  },
  async setStatus(uid: string, status: Exclude<BiometricsStatus, null>) {
    await AsyncStorage.setItem(keyFor(uid), status);
  },
  async clearStatus(uid: string) {
    await AsyncStorage.removeItem(keyFor(uid));
  },
};
