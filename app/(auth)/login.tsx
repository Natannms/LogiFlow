import React, { useState } from "react";
import { View, TextInput, Text, Alert, ActivityIndicator, Pressable, SafeAreaView, KeyboardAvoidingView, Platform } from "react-native";
import { Link } from "expo-router";
import LottieView from "lottie-react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { ApiError, getApiBaseUrl } from "@/services/ApiClient";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Erro", "Preencha todos os campos");
      return;
    }

    if (!getApiBaseUrl()) {
      Alert.alert("Configuração faltando", "Defina EXPO_PUBLIC_API_URL no .env para habilitar o login.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (error: any) {
      const e = error as Partial<ApiError>;
      if (e.status === 401 || e.message === "invalid_credentials") {
        Alert.alert("Erro", "Email ou senha inválidos");
      } else if (e.message === "API_URL_MISSING") {
        Alert.alert("Configuração faltando", "Defina EXPO_PUBLIC_API_URL no .env para habilitar o login.");
      } else {
        Alert.alert("Erro", "Erro ao fazer login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      Alert.alert("Em breve", "Login com Google será habilitado no backend.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View className="flex-1 justify-center px-6">
          <View className="w-full max-w-sm self-center">
            <View className="items-center mb-6">
              <View className="bg-white rounded-2xl w-28 h-28 items-center justify-center shadow-sm">
                <LottieView
                  source={require("../../assets/lottiefiles/Empty_box.json")}
                  autoPlay
                  loop
                  style={{ width: 96, height: 96 }}
                />
              </View>
            </View>

            <Text className="text-2xl font-extrabold text-slate-900 text-center">Welcome back</Text>
            <Text className="text-slate-500 text-center mt-2">
              Please enter your details to access your dashboard.
            </Text>

            <View className="mt-6">
              <Text className="text-xs font-semibold text-slate-500 mb-2">Email Address</Text>
              <View className="bg-white border border-slate-200 rounded-xl flex-row items-center px-3 h-12">
                <Ionicons name="mail-outline" size={18} color="#94A3B8" />
                <TextInput
                  className="flex-1 ml-3 text-slate-900"
                  placeholder="admin@logiflow.com"
                  placeholderTextColor="#94A3B8"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  textContentType="emailAddress"
                />
              </View>

              <Text className="text-xs font-semibold text-slate-500 mt-4 mb-2">Password</Text>
              <View className="bg-white border border-slate-200 rounded-xl flex-row items-center px-3 h-12">
                <Ionicons name="lock-closed-outline" size={18} color="#94A3B8" />
                <TextInput
                  className="flex-1 ml-3 text-slate-900"
                  placeholder="••••••••"
                  placeholderTextColor="#94A3B8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  textContentType="password"
                />
                <Pressable
                  className="h-10 w-10 items-center justify-center"
                  onPress={() => setShowPassword((v) => !v)}>
                  <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color="#94A3B8" />
                </Pressable>
              </View>

              <View className="flex-row items-center justify-between mt-4">
                <Pressable className="flex-row items-center" onPress={() => setRememberMe((v) => !v)}>
                  <View className="w-5 h-5 rounded border border-slate-300 bg-white items-center justify-center">
                    {rememberMe ? <Ionicons name="checkmark" size={14} color="#F97316" /> : null}
                  </View>
                  <Text className="ml-2 text-sm text-slate-600">Remember me</Text>
                </Pressable>

                <Pressable onPress={() => Alert.alert("Em breve", "Recuperação de senha será adicionada.")}>
                  <Text className="text-sm font-semibold text-orange-600">Forgot password?</Text>
                </Pressable>
              </View>

              <View className="mt-5">
                {loading ? (
                  <View className="h-12 rounded-xl bg-orange-600 items-center justify-center">
                    <ActivityIndicator color="#FFFFFF" />
                  </View>
                ) : (
                  <Pressable className="h-12 rounded-xl bg-orange-600 items-center justify-center" onPress={handleLogin}>
                    <Text className="text-white font-semibold text-base">Sign In</Text>
                  </Pressable>
                )}
              </View>

              <View className="flex-row items-center my-5">
                <View className="flex-1 h-px bg-slate-200" />
                <Text className="mx-3 text-xs text-slate-400 font-semibold">OR CONTINUE WITH</Text>
                <View className="flex-1 h-px bg-slate-200" />
              </View>

              <Pressable
                className="h-12 rounded-xl bg-white border border-slate-200 items-center justify-center flex-row"
                onPress={handleGoogleLogin}
                disabled={googleLoading}>
                {googleLoading ? (
                  <ActivityIndicator />
                ) : (
                  <>
                    <Text className="text-lg font-bold mr-2">G</Text>
                    <Text className="text-slate-700 font-semibold">Google</Text>
                  </>
                )}
              </Pressable>

              <View className="mt-6 flex-row justify-center">
                <Text className="text-slate-500">Don&apos;t have an account? </Text>
                <Link href="/(auth)/register" asChild>
                  <Text className="text-orange-600 font-semibold">Create account</Text>
                </Link>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
