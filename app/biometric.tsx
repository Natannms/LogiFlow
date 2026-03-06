import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, SafeAreaView, Text, View } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { BiometricService, BiometricsStatus } from "@/services/BiometricService";
import { router } from "expo-router";

type SupportState =
  | { status: "checking" }
  | { status: "unsupported" }
  | { status: "supported"; isEnrolled: boolean };

export default function BiometricScreen() {
  const { user, logout } = useAuth();
  const uid = user?.id ?? null;
  const [support, setSupport] = useState<SupportState>({ status: "checking" });
  const [saving, setSaving] = useState(false);
  const [localStatus, setLocalStatus] = useState<BiometricsStatus>(null);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!mounted) return;

      if (!hasHardware) {
        setSupport({ status: "unsupported" });
        return;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!mounted) return;
      setSupport({ status: "supported", isEnrolled });
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!uid) return;
    let mounted = true;
    (async () => {
      const s = await BiometricService.getStatus(uid);
      if (!mounted) return;
      setLocalStatus(s);
    })();
    return () => {
      mounted = false;
    };
  }, [uid]);

  const mode = useMemo(() => {
    if (!uid) return "loading";
    if (localStatus === "enabled") return "unlock";
    return "setup";
  }, [localStatus, uid]);

  const title = mode === "unlock" ? "Unlock with biometrics" : "Enable biometrics";
  const subtitle =
    mode === "unlock"
      ? "Confirm your identity to continue."
      : "Use your fingerprint/face to quickly access your account.";

  const goToApp = () => router.replace("/(tabs)");

  const handleSkip = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      await BiometricService.setStatus(uid, "skipped");
      goToApp();
    } finally {
      setSaving(false);
    }
  };

  const handleEnable = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        await BiometricService.setStatus(uid, "skipped");
        goToApp();
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Confirm biometrics",
        cancelLabel: "Cancel",
        fallbackLabel: "Use passcode",
      });

      if (!result.success) return;

      await BiometricService.setStatus(uid, "enabled");
      goToApp();
    } finally {
      setSaving(false);
    }
  };

  const handleUnlock = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Unlock LogiFlow",
        cancelLabel: "Cancel",
        fallbackLabel: "Use passcode",
      });

      if (!result.success) return;
      goToApp();
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
  };

  if (!uid || support.status === "checking") {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 items-center justify-center">
        <ActivityIndicator />
      </SafeAreaView>
    );
  }

  const unsupported = support.status === "unsupported" || (support.status === "supported" && !support.isEnrolled);
  const primaryAction = mode === "unlock" ? handleUnlock : handleEnable;
  const primaryLabel = mode === "unlock" ? "Unlock" : "Enable";

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="flex-1 justify-center px-6">
        <View className="w-full max-w-sm self-center">
          <View className="items-center mb-6">
            <View className="bg-white rounded-2xl w-28 h-28 items-center justify-center shadow-sm">
              <Ionicons name="finger-print-outline" size={52} color="#F97316" />
            </View>
          </View>

          <Text className="text-2xl font-extrabold text-slate-900 text-center">{title}</Text>
          <Text className="text-slate-500 text-center mt-2">{subtitle}</Text>

          {unsupported ? (
            <View className="mt-6 bg-white border border-slate-200 rounded-2xl p-4">
              <Text className="text-slate-700 font-semibold">Biometrics unavailable</Text>
              <Text className="text-slate-500 mt-1">
                This device doesn’t support biometrics or none are enrolled. You can continue without it.
              </Text>
            </View>
          ) : null}

          <View className="mt-6">
            <Pressable
              className="h-12 rounded-xl bg-orange-600 items-center justify-center"
              onPress={primaryAction}
              disabled={saving || unsupported}>
              {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text className="text-white font-semibold text-base">{primaryLabel}</Text>}
            </Pressable>

            {mode === "setup" ? (
              <Pressable className="h-12 rounded-xl bg-white border border-slate-200 items-center justify-center mt-3" onPress={handleSkip} disabled={saving}>
                <Text className="text-slate-700 font-semibold text-base">Not now</Text>
              </Pressable>
            ) : (
              <Pressable className="h-12 rounded-xl bg-white border border-slate-200 items-center justify-center mt-3" onPress={handleSignOut} disabled={saving}>
                <Text className="text-slate-700 font-semibold text-base">Sign out</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
