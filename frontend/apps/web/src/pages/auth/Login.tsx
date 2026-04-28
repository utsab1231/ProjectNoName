import DinoLogo from "@/components/DinoLogo";
import DragonBackground from "@/components/DragonBackground";
import { loginSchema, type LoginFormValues } from "@/schemas/authSchemas";
import { useAuthStore } from "@/store/authStore";
import {
  tokenManager,
  usePostApiAuthLogin as useLoginMutation,
} from "@choremon/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const setToken = useAuthStore((s) => s.setToken);
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user) {
      const dest = (user as any).role === "Parent" ? "/parent" : "/kid";
      navigate(dest, { replace: true });
    }
  }, [user, navigate]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const login = useLoginMutation();

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const res = await login.mutateAsync({ data: values });
      // persist in-memory token and set user in store
      if (res?.token) {
        tokenManager.set(res.token);
        setToken(res.token);
      }
      setUser(res as any);
      toast.success(`Welcome back, ${res.displayName}!`);
      navigate(res.role === "Parent" ? "/parent" : "/kid", { replace: true });
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-inter">
      <DragonBackground
        startColor="#0F766E"
        endColor="#1D4ED8"
        accentColor="#dedad7"
        dragonCount={25}
        imageOpacity={0.22}
      />
      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md text-center p-8 bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl shadow-2xl mx-4">
        <div className="flex justify-center flex-col items-center mb-8">
          <div className="mb-6">
            <DinoLogo />
          </div>
          <h2 className="text-4xl font-extrabold text-white tracking-tight">
            ChoreMon
          </h2>
          <p className="mt-3 text-lg text-blue-100">
            Experience the Magic of Chores
          </p>
        </div>

        <form className="space-y-6 text-left" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-sm font-medium text-blue-100 mb-1.5 ml-1">
              Email Address
            </label>
            <input
              type="email"
              {...register("email")}
              aria-invalid={errors.email ? "true" : "false"}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all placeholder:text-blue-200"
              placeholder="e.g. sarah@example.com"
            />
            {errors.email ? (
              <p className="mt-1.5 ml-1 text-sm text-amber-200">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="relative">
            <label className="block text-sm font-medium text-blue-100 mb-1.5 ml-1">
              Password
            </label>
            <input
              type={showPassword ? "text" : "password"}
              {...register("password")}
              aria-invalid={errors.password ? "true" : "false"}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 transition-all placeholder:text-blue-200 pr-10"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/70 hover:text-white/90 transition-colors mt-6"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              )}
            </button>
            {errors.password ? (
              <p className="mt-1.5 ml-1 text-sm text-amber-200">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white text-blue-600 rounded-full font-bold text-lg shadow-[0_8px_16px_rgba(0,0,0,0.1)] transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 mt-8"
          >
            {isSubmitting ? "Signing in..." : "Get Started"}
          </button>
        </form>

        <div className="mt-8 text-sm text-center">
          <p className="text-blue-100">
            Are you a parent without an account?{" "}
            <Link
              to="/register"
              className="font-bold text-amber-400 hover:text-amber-300 transition-colors"
            >
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
