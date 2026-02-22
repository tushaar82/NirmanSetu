import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Building2, Loader2, Shield, Lock, Mail, ArrowRight, CheckCircle2 } from "lucide-react";
import { authApi } from "@/api/auth.api";
import { useAuthStore } from "@/stores/authStore";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

const totpSchema = z.object({
  totpCode: z.string().length(6, "TOTP code must be 6 digits"),
});

type LoginFormData = z.infer<typeof loginSchema>;
type TotpFormData = z.infer<typeof totpSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresTotp, setRequiresTotp] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string>("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const {
    register: registerTotp,
    handleSubmit: handleSubmitTotp,
    formState: { errors: totpErrors },
  } = useForm<TotpFormData>({
    resolver: zodResolver(totpSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authApi.login({
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      });

      if (response.success) {
        if ("requiresTotp" in response.data && response.data.requiresTotp) {
          setRequiresTotp(true);
          setPendingEmail(data.email);
        } else {
          const { user, tokens } = response.data as { user: { id: string; email: string; name: string; role: string; companyId?: string }; tokens: { accessToken: string; refreshToken: string } };
          login(user as any, tokens as any);
          
          const from = (location.state as { from?: { pathname: string } })?.from?.pathname || "/dashboard";
          navigate(from, { replace: true });
        }
      } else {
        setError(response.message || "Login failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred during login");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmitTotp = async (data: TotpFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authApi.verifyTotp({
        email: pendingEmail,
        totpCode: data.totpCode,
      });

      if (response.success) {
        const { user, tokens } = response.data;
        login(user, tokens);
        
        const from = (location.state as { from?: { pathname: string } })?.from?.pathname || "/dashboard";
        navigate(from, { replace: true });
      } else {
        setError(response.message || "Invalid TOTP code");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700" />
        
        {/* Decorative shapes */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 text-white">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/30">
                <Building2 className="h-7 w-7 text-white" />
              </div>
              <span className="text-2xl font-bold">NirmanSetu</span>
            </div>
          </div>
          
          <div className="space-y-6">
            <h2 className="text-4xl font-bold leading-tight">
              Streamline Your
              <br />
              <span className="text-cyan-300">Construction Compliance</span>
            </h2>
            <p className="text-lg text-white/80 max-w-md">
              Manage RERA filings, labour compliance, and project documentation all in one place.
            </p>
            
            {/* Feature list */}
            <div className="space-y-4 pt-4">
              {[
                "Automated QPR filings",
                "Real-time compliance tracking",
                "Secure document vault",
                "Multi-project management",
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-400/20 flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  </div>
                  <span className="text-white/90">{feature}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="text-sm text-white/60">
            © 2025 NirmanSetu. All rights reserved.
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-slate-50/50">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center">
            <div className="mx-auto h-14 w-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Building2 className="h-8 w-8 text-white" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-slate-900">NirmanSetu</h2>
          </div>

          {/* Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold text-slate-900">
              {!requiresTotp ? "Welcome back" : "Two-Factor Authentication"}
            </h1>
            <p className="mt-2 text-slate-500">
              {!requiresTotp 
                ? "Sign in to access your compliance dashboard" 
                : "Enter the code from your authenticator app"}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 animate-fade-in-up">
              <div className="h-5 w-5 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-red-600 text-xs">!</span>
              </div>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Login Form */}
          {!requiresTotp ? (
            <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-4">
                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      {...register("email")}
                      id="email"
                      type="email"
                      autoComplete="email"
                      className={cn(
                        "block w-full pl-12 pr-4 py-3 bg-white border rounded-xl text-sm",
                        "placeholder:text-slate-400",
                        "transition-all duration-200",
                        errors.email 
                          ? "border-red-300 focus:border-red-500 focus:ring-red-500/20" 
                          : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 hover:border-slate-300"
                      )}
                      placeholder="you@company.com"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
                      <span className="text-xs">•</span>
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password Field */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      {...register("password")}
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className={cn(
                        "block w-full pl-12 pr-12 py-3 bg-white border rounded-xl text-sm",
                        "placeholder:text-slate-400",
                        "transition-all duration-200",
                        errors.password 
                          ? "border-red-300 focus:border-red-500 focus:ring-red-500/20" 
                          : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 hover:border-slate-300"
                      )}
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
                      <span className="text-xs">•</span>
                      {errors.password.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Remember & Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    {...register("rememberMe")}
                    type="checkbox"
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20 transition-colors"
                  />
                  <span className="text-sm text-slate-600 group-hover:text-slate-700 transition-colors">
                    Remember me
                  </span>
                </label>

                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={cn(
                  "w-full flex items-center justify-center gap-2 py-3.5 px-4",
                  "bg-gradient-to-r from-blue-600 to-indigo-600 text-white",
                  "rounded-xl font-medium text-sm",
                  "shadow-lg shadow-blue-500/25",
                  "transition-all duration-200",
                  "hover:shadow-blue-500/40 hover:scale-[1.02] hover:-translate-y-0.5",
                  "active:scale-[0.98]",
                  "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:translate-y-0"
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* TOTP Form */
            <form className="space-y-5" onSubmit={handleSubmitTotp(onSubmitTotp)}>
              <div className="text-center py-4">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg shadow-green-500/25 mb-4">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <p className="text-slate-600">
                  Enter the 6-digit code from your authenticator app
                </p>
              </div>

              <div>
                <label htmlFor="totp" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Authentication Code
                </label>
                <input
                  {...registerTotp("totpCode")}
                  id="totp"
                  type="text"
                  maxLength={6}
                  className={cn(
                    "block w-full px-4 py-4 bg-white border rounded-xl text-center",
                    "text-2xl font-bold tracking-[0.5em] text-slate-900",
                    "placeholder:text-slate-300",
                    "transition-all duration-200",
                    totpErrors.totpCode 
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500/20" 
                      : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 hover:border-slate-300"
                  )}
                  placeholder="000000"
                />
                {totpErrors.totpCode && (
                  <p className="mt-1.5 text-sm text-red-600 text-center">
                    {totpErrors.totpCode.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={cn(
                  "w-full flex items-center justify-center gap-2 py-3.5 px-4",
                  "bg-gradient-to-r from-emerald-500 to-green-600 text-white",
                  "rounded-xl font-medium text-sm",
                  "shadow-lg shadow-green-500/25",
                  "transition-all duration-200",
                  "hover:shadow-green-500/40 hover:scale-[1.02] hover:-translate-y-0.5",
                  "active:scale-[0.98]",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  "Verify"
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setRequiresTotp(false);
                  setPendingEmail("");
                  setError(null);
                }}
                className="w-full text-center text-sm text-slate-500 hover:text-slate-700 transition-colors py-2"
              >
                ← Back to login
              </button>
            </form>
          )}

          {/* Footer */}
          <div className="pt-6 border-t border-slate-200">
            <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
              <Shield className="h-4 w-4" />
              <span>Protected by enterprise-grade security</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
