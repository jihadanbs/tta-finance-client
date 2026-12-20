import { zodResolver } from "@hookform/resolvers/zod";
import {
  type LoginFormValues,
  loginSchema,
} from "@public/features/login/schema";
import { ApiError } from "@shared/lib/http-base";
import {
  IconEye,
  IconEyeOff,
  IconLock,
  IconShieldLock,
  IconWallet,
} from "@tabler/icons-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

interface LoginFormProps {
  portal: "operational" | "admin";
  onAuthenticate: (values: LoginFormValues) => Promise<void>;
}

export function LoginForm({ portal, onAuthenticate }: LoginFormProps) {
  const isAdmin = portal === "admin";
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await onAuthenticate(values);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError(
          "Tidak dapat terhubung ke server. Periksa koneksi jaringan.",
        );
      }
    }
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4 py-10">
      <div className="w-full max-w-[390px] bg-surface border border-hairline rounded-xl p-7">
        <div className="flex items-center gap-3 pb-6 mb-6 border-b border-hairline">
          <div
            className={`h-10 w-10 rounded-lg flex items-center justify-center ${
              isAdmin
                ? "bg-ink text-amber-300"
                : "bg-ledger-green/10 text-ledger-green border border-ledger-green/20"
            }`}
          >
            {isAdmin ? (
              <IconShieldLock size={20} stroke={1.8} />
            ) : (
              <IconWallet size={20} stroke={1.8} />
            )}
          </div>
          <div>
            <h1 className="text-[15px] font-semibold tracking-tight text-ink">
              {isAdmin ? "TTA Finance — Console Admin" : "TTA Finance"}
            </h1>
            <p className="text-xs text-muted">
              {isAdmin
                ? "Otentikasi khusus Super Administrator"
                : "Buku Kas Kecil & Operasional Kantor"}
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-ink mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder={isAdmin ? "admin@tta.local" : "nama@tta.local"}
              {...register("email")}
              className="w-full h-10 px-3 rounded-lg border border-hairline bg-white text-sm text-ink placeholder:text-stone-400 focus:outline-none focus:border-ink transition"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-ledger-red">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-ink mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Masukkan password"
                {...register("password")}
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-hairline bg-white text-sm text-ink placeholder:text-stone-400 focus:outline-none focus:border-ink transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Lihat password"
                }
                className="absolute inset-y-0 right-0 px-3 flex items-center text-muted hover:text-ink cursor-pointer"
              >
                {showPassword ? (
                  <IconEyeOff size={16} stroke={1.8} />
                ) : (
                  <IconEye size={16} stroke={1.8} />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-ledger-red">
                {errors.password.message}
              </p>
            )}
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs text-ledger-red"
            >
              {serverError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 rounded-lg bg-ink hover:bg-stone-800 disabled:opacity-60 text-white text-sm font-medium transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <IconLock size={15} stroke={1.8} />
            {isSubmitting ? "Memverifikasi..." : "Masuk"}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-hairline flex items-center justify-between text-[11px] text-muted">
          <span>Sesi terenkripsi OS Keyring</span>
          {isAdmin ? (
            <Link to="/login" className="text-ink font-medium hover:underline">
              Portal Operasional
            </Link>
          ) : (
            <Link to="/admin/login" className="hover:text-ink transition">
              Admin
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
