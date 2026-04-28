import {
  tokenManager,
  usePostApiAuthRegister,
  usePostApiAuthVerifyOtp,
} from "@choremon/api";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuthStore } from "../store/authStore";

type RegisterScreenProps = {
  onShowLogin?: () => void;
};

export default function RegisterScreen({ onShowLogin }: RegisterScreenProps) {
  const setUser = useAuthStore((s) => s.setUser);
  const setToken = useAuthStore((s) => s.setToken);
  const registerMutation = usePostApiAuthRegister();
  const verifyOtpMutation = usePostApiAuthVerifyOtp();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [otpVisible, setOtpVisible] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState("");

  const canSubmit = useMemo(() => {
    return !!displayName.trim() && !!email.trim() && !!password;
  }, [displayName, email, password]);

  const handleRegister = async () => {
    if (!canSubmit) {
      setError("Display name, email and password are required.");
      return;
    }

    setError(null);

    try {
      await registerMutation.mutateAsync({
        data: {
          displayName: displayName.trim(),
          email: email.trim(),
          password,
        },
      });

      setPendingEmail(email.trim());
      setOtp("");
      setOtpError(null);
      setOtpVisible(true);
    } catch (err: any) {
      const message = err?.response?.data?.message ?? "Registration failed";
      setError(message);
    }
  };

  const handleVerifyOtp = async () => {
    if (!pendingEmail) {
      setOtpError("Missing registration email. Please register again.");
      return;
    }

    if (!otp.trim()) {
      setOtpError("OTP is required.");
      return;
    }

    setOtpError(null);

    try {
      const res = await verifyOtpMutation.mutateAsync({
        data: {
          email: pendingEmail,
          otp: otp.trim(),
        },
      });

      if (res?.token) {
        tokenManager.set(res.token);
        setToken(res.token);
      }

      setUser(res as any);
      setOtpVisible(false);
    } catch (err: any) {
      const message = err?.response?.data?.message ?? "OTP verification failed";
      setOtpError(message);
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

            <Text style={styles.title}>Register</Text>
            <Text style={styles.subtitle}>Join the ChoreMon family</Text>

            <TextInput
              style={styles.input}
              placeholder="Display Name"
              placeholderTextColor="#BFDBFE"
              value={displayName}
              onChangeText={setDisplayName}
            />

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
              textContentType="newPassword"
            />

            <Text style={styles.hintText}>
              Use at least 8 characters with uppercase, lowercase and a special
              character.
            </Text>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Pressable
              style={[
                styles.primaryButton,
                (registerMutation.isPending || !canSubmit) &&
                  styles.buttonDisabled,
              ]}
              onPress={() => {
                void handleRegister();
              }}
              disabled={registerMutation.isPending || !canSubmit}
            >
              {registerMutation.isPending ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.primaryButtonText}>Create Account</Text>
              )}
            </Pressable>

            {onShowLogin ? (
              <Pressable style={styles.switchButton} onPress={onShowLogin}>
                <Text style={styles.switchText}>
                  Already have an account? Sign in
                </Text>
              </Pressable>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={otpVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOtpVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Verify Your Email</Text>
            <Text style={styles.modalSubtitle}>
              Enter the OTP sent to {pendingEmail}
            </Text>

            <TextInput
              style={styles.otpInput}
              placeholder="123456"
              placeholderTextColor="#BFDBFE"
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
            />

            {otpError ? <Text style={styles.errorText}>{otpError}</Text> : null}

            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalGhostButton}
                onPress={() => setOtpVisible(false)}
              >
                <Text style={styles.modalGhostButtonText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modalPrimaryButton,
                  verifyOtpMutation.isPending && styles.buttonDisabled,
                ]}
                onPress={() => {
                  void handleVerifyOtp();
                }}
                disabled={verifyOtpMutation.isPending}
              >
                {verifyOtpMutation.isPending ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.modalPrimaryButtonText}>Verify OTP</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
  hintText: {
    marginTop: -2,
    marginBottom: 10,
    color: "#BFDBFE",
    fontSize: 12,
    lineHeight: 18,
  },
  errorText: {
    color: "#FECACA",
    marginBottom: 10,
    fontSize: 13,
  },
  primaryButton: {
    backgroundColor: "#F59E0B",
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    marginTop: 6,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  switchButton: {
    marginTop: 14,
    alignItems: "center",
  },
  switchText: {
    color: "#FCD34D",
    fontWeight: "700",
    fontSize: 13,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(2,6,23,0.62)",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  modalCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    backgroundColor: "rgba(15,23,42,0.88)",
    padding: 20,
  },
  modalTitle: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 8,
  },
  modalSubtitle: {
    color: "#DBEAFE",
    fontSize: 14,
    marginBottom: 16,
  },
  otpInput: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    color: "#ffffff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    letterSpacing: 6,
    textAlign: "center",
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  modalGhostButton: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  modalGhostButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  modalPrimaryButton: {
    flex: 1,
    borderRadius: 999,
    backgroundColor: "#F59E0B",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  modalPrimaryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
});
