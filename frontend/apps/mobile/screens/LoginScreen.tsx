import { tokenManager, usePostApiAuthLogin } from "@choremon/api";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuthStore } from "../store/authStore";

type LoginScreenProps = {
  onShowRegister?: () => void;
};

export default function LoginScreen({ onShowRegister }: LoginScreenProps) {
  const setUser = useAuthStore((s) => s.setUser);
  const setToken = useAuthStore((s) => s.setToken);
  const loginMutation = usePostApiAuthLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    debugger;
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    setError(null);

    try {
      const res = await loginMutation.mutateAsync({
        data: {
          email: email.trim(),
          password,
        },
      });

      if (res?.token) {
        tokenManager.set(res.token);
        setToken(res.token);
      }

      setUser(res as any);
    } catch (err: any) {
      debugger;
      const message = err?.response?.data?.message ?? "Login failed";
      setError(message);
    }
  };

  return (
    <LinearGradient colors={["#0F766E", "#1D4ED8"]} style={styles.page}>
      <View style={[styles.blob, styles.blobOne]} />
      <View style={[styles.blob, styles.blobTwo]} />
      <View style={[styles.blob, styles.blobThree]} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <View style={styles.logoWrap}>
              <Text style={styles.logoText}>CM</Text>
            </View>

            <Text style={styles.title}>Login</Text>
            <Text style={styles.subtitle}>Experience the Magic of Chores</Text>

            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor="#BFDBFE"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              textContentType="emailAddress"
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#BFDBFE"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textContentType="password"
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Pressable
              style={[
                styles.primaryButton,
                loginMutation.isPending ? styles.buttonDisabled : null,
              ]}
              onPress={() => {
                void handleLogin();
              }}
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.primaryButtonText}>Get Started</Text>
              )}
            </Pressable>

            {onShowRegister ? (
              <Pressable onPress={onShowRegister} style={styles.switchButton}>
                <Text style={styles.switchText}>
                  Are you a parent without an account? Register here
                </Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  page: {
    flex: 1,
    position: "relative",
  },
  blob: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.22,
    backgroundColor: "#F97316",
  },
  blobOne: {
    width: 220,
    height: 220,
    top: -60,
    right: -50,
  },
  blobTwo: {
    width: 170,
    height: 170,
    bottom: 140,
    left: -70,
  },
  blobThree: {
    width: 130,
    height: 130,
    bottom: 40,
    right: 30,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    backgroundColor: "rgba(255,255,255,0.12)",
    padding: 22,
  },
  logoWrap: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 16,
  },
  logoText: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0F766E",
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 17,
    color: "#DBEAFE",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    color: "#ffffff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 12,
  },
  errorText: {
    color: "#FECACA",
    marginBottom: 10,
    fontSize: 13,
  },
  primaryButton: {
    backgroundColor: "#ffffff",
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    marginTop: 6,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  primaryButtonText: {
    color: "#2563EB",
    fontSize: 18,
    fontWeight: "700",
  },
  switchButton: {
    marginTop: 14,
    alignItems: "center",
  },
  switchText: {
    color: "#FCD34D",
    fontWeight: "700",
    fontSize: 13,
    textAlign: "center",
  },
});
