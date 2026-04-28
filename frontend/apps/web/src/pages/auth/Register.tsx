import DinoLogo from "@/components/DinoLogo";
import DragonBackground from "@/components/DragonBackground";
import {
  registerSchema,
  verifyOtpSchema,
  type RegisterFormValues,
  type VerifyOtpFormValues,
} from "@/schemas/authSchemas";
import { useAuthStore } from "@/store/authStore";
import {
  tokenManager,
  usePostApiAuthRegister as useRegisterMutation,
  usePostApiAuthVerifyOtp as useVerifyOtpMutation,
} from "@choremon/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const setToken = useAuthStore((s) => s.setToken);
  const setUser = useAuthStore((s) => s.setUser);
  const register = useRegisterMutation();
  const verifyOtp = useVerifyOtpMutation();
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      displayName: "",
      email: "",
      password: "",
    },
  });
  const {
    register: registerOtpField,
    handleSubmit: handleOtpSubmit,
    reset: resetOtpForm,
    formState: { errors: otpErrors, isSubmitting: isOtpVerifying },
  } = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(verifyOtpSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      otp: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await register.mutateAsync({ data: values });
      setPendingEmail(values.email);
      resetOtpForm({ otp: "" });
      setIsOtpModalOpen(true);
      toast.success(
        "Registration successful. Enter the OTP sent to your email.",
      );
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  const onVerifyOtp = async (values: VerifyOtpFormValues) => {
    if (!pendingEmail) {
      toast.error("Missing email context. Please register again.");
      setIsOtpModalOpen(false);
      return;
    }

    try {
      const res = await verifyOtp.mutateAsync({
        data: {
          email: pendingEmail,
          otp: values.otp,
        },
      });
      if (res?.token) {
        tokenManager.set(res.token);
        setToken(res.token);
        setUser(res as any);
      }
      toast.success("Email verified successfully!");
      setIsOtpModalOpen(false);
      navigate(res?.role === "Child" ? "/kid" : "/parent");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "OTP verification failed");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-inter">
      <DragonBackground
        startColor="#0F766E"
        endColor="#1D4ED8"
        accentColor="#F97316"
        dragonCount={25}
        imageOpacity={0.18}
      />
      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md text-center p-8 bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl shadow-2xl mx-4">
        <div className="flex justify-center flex-col items-center mb-8">
          <div className="bg-white rounded-[20px] shadow-sm flex justify-center items-center mb-6">
            <DinoLogo />
          </div>
          <h2 className="text-4xl font-extrabold text-white tracking-tight">
            Register
          </h2>
          <p className="mt-3 text-lg text-blue-100">Join the ChoreMon family</p>
        </div>

        <form className="space-y-6 text-left" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1.5 ml-1">
              Display Name
            </label>
            <input
              type="text"
              {...registerField("displayName")}
              aria-invalid={errors.displayName ? "true" : "false"}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all placeholder:text-blue-200"
              placeholder="e.g. Sarah"
            />
            {errors.displayName ? (
              <p className="mt-1.5 ml-1 text-sm text-amber-200">
                {errors.displayName.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1.5 ml-1">
              Email Address
            </label>
            <input
              type="email"
              {...registerField("email")}
              aria-invalid={errors.email ? "true" : "false"}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all placeholder:text-blue-200"
              placeholder="sarah@example.com"
            />
            {errors.email ? (
              <p className="mt-1.5 ml-1 text-sm text-amber-200">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1.5 ml-1">
              Password
            </label>
            <input
              type="password"
              {...registerField("password")}
              aria-invalid={errors.password ? "true" : "false"}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all placeholder:text-blue-200"
              placeholder="••••••••"
            />
            {errors.password ? (
              <p className="mt-1.5 ml-1 text-sm text-amber-200">
                {errors.password.message}
              </p>
            ) : null}
            <p className="mt-1.5 ml-1 text-xs text-blue-200/90">
              Use at least 8 characters with one uppercase letter, one lowercase
              letter, and one special character.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-amber-500 text-white rounded-full font-bold text-lg shadow-[0_8px_16px_rgba(0,0,0,0.1)] transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 mt-8"
          >
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="mt-8 text-sm text-center">
          <p className="text-blue-100">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-amber-400 hover:text-amber-300 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {isOtpModalOpen ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/50 px-4">
          <div className="w-full max-w-md rounded-3xl border border-white/20 bg-white/10 p-6 text-left shadow-2xl backdrop-blur-lg">
            <h3 className="text-2xl font-bold text-white">Verify Your Email</h3>
            <p className="mt-2 text-sm text-blue-100">
              Enter the 6-digit OTP sent to{" "}
              <span className="font-semibold">{pendingEmail}</span>
            </p>

            <form
              className="mt-6 space-y-4"
              onSubmit={handleOtpSubmit(onVerifyOtp)}
            >
              <div>
                <label className="block text-sm font-medium text-blue-100 mb-1.5 ml-1">
                  OTP Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  {...registerOtpField("otp")}
                  aria-invalid={otpErrors.otp ? "true" : "false"}
                  className="w-full px-4 py-3 bg-white/20 border border-white/30 text-white rounded-xl tracking-[0.35em] text-center focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all placeholder:text-blue-200"
                  placeholder="123456"
                />
                {otpErrors.otp ? (
                  <p className="mt-1.5 ml-1 text-sm text-amber-200">
                    {otpErrors.otp.message}
                  </p>
                ) : null}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOtpModalOpen(false)}
                  className="flex-1 rounded-full border border-white/30 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isOtpVerifying}
                  className="flex-1 rounded-full bg-amber-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_16px_rgba(0,0,0,0.1)] transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                >
                  {isOtpVerifying ? "Verifying..." : "Verify OTP"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
