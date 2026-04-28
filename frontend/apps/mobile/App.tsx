import { FloatingDevTools } from "@buoy-gg/core";
import { tokenManager } from "@choremon/api";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { initApi } from "./config/api";
import { LoginScreen, RegisterScreen } from "./screens";
import { useAuthStore } from "./store/authStore";

const queryClient = new QueryClient();

function AppContent() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [authScreen, setAuthScreen] = useState<"login" | "register">("login");

  if (!user) {
    if (authScreen === "register") {
      return <RegisterScreen onShowLogin={() => setAuthScreen("login")} />;
    }

    return <LoginScreen onShowRegister={() => setAuthScreen("register")} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Welcome to the mobile app {user.displayName}
      </Text>
      <Text style={styles.subtitle}>Role: {user.role}</Text>

      <Pressable
        style={styles.logoutButton}
        onPress={() => {
          tokenManager.clear();
          logout();
        }}
      >
        <Text style={styles.logoutButtonText}>Logout</Text>
      </Pressable>

      <StatusBar style="auto" />
    </View>
  );
}

export default function App() {
  const isBootstrapped = useAuthStore((s) => s.isBootstrapped);
  const setBootstrapped = useAuthStore((s) => s.setBootstrapped);

  useEffect(() => {
    initApi();
    setBootstrapped(true);
  }, [setBootstrapped]);

  if (!isBootstrapped) {
    return (
      <View style={styles.container}>
        <Text style={styles.subtitle}>Loading...</Text>
      </View>
    );
  }

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <AppContent />
      </QueryClientProvider>
      <FloatingDevTools
        licenseKey={process.env.EXPO_PUBLIC_LICENSE_KEY_FLOATING}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#4b5563",
    marginBottom: 20,
  },
  logoutButton: {
    backgroundColor: "#ef4444",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  logoutButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
