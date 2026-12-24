"use client";

import { useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Gem,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("Login");

  const isRTL = locale === "fa";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      });

      if (result.error) {
        setError(t("invalidCredentials"));
        return;
      }

      router.replace(`/${locale}/admin`);
      router.refresh();
    } catch {
      setError(t("connectionError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir={isRTL ? "rtl" : "ltr"}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080b10] px-4 py-10 text-white"
    >
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#c49a45]/10 blur-[130px]" />

        <div className="absolute -bottom-52 -left-40 h-[550px] w-[550px] rounded-full bg-[#c49a45]/5 blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "55px 55px",
          }}
        />
      </div>

      {/* Main Card */}
      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#10151c] shadow-[0_30px_100px_rgba(0,0,0,0.5)] lg:grid-cols-2">
        {/* Branding Panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#242117] via-[#171912] to-[#10151a] p-12 lg:flex">
          <div className="absolute -right-24 top-20 h-80 w-80 rounded-full border border-[#c49a45]/10" />

          <div className="absolute -right-12 top-32 h-56 w-56 rounded-full border border-[#c49a45]/10" />

          <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#c49a45]/10 blur-[100px]" />

          <div className="relative z-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c49a45]/30 bg-[#c49a45]/10 text-[#d6b36a]">
              <Gem size={29} strokeWidth={1.5} />
            </div>

            <h2 className="mt-7 max-w-sm text-3xl font-bold leading-relaxed text-white">
              {t("brand")}
            </h2>

            <p className="mt-3 text-sm tracking-wide text-[#c49a45]">
              {t("brandSubtitle")}
            </p>
          </div>

          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="h-px w-10 bg-[#c49a45]" />
              <Sparkles size={16} className="text-[#c49a45]" />
            </div>

            <p className="max-w-sm text-sm leading-8 text-gray-400">
              {t("security")}
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-gray-500">
            <span>{t("footer")}</span>
            <span>2026</span>
          </div>
        </section>

        {/* Login Form */}
        <section className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-14">
          {/* Mobile Branding */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#c49a45]/30 bg-[#c49a45]/10 text-[#d6b36a]">
              <Gem size={25} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-white">{t("brand")}</h2>

              <p className="mt-1 text-xs text-[#c49a45]">
                {t("brandSubtitle")}
              </p>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-9">
            <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#c49a45]/10 text-[#d6b36a]">
              <LockKeyhole size={21} />
            </div>

            <p className="mb-2 text-sm font-medium text-[#c49a45]">
              {t("welcome")}
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-white">
              {t("title")}
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-400">
              {t("description")}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2.5 block text-sm font-medium text-gray-300"
              >
                {t("email")}
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className={`absolute top-1/2 -translate-y-1/2 text-gray-500 ${
                    isRTL ? "right-4" : "left-4"
                  }`}
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  autoFocus
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={t("emailPlaceholder")}
                  className={`h-14 w-full rounded-xl border border-white/10 bg-[#080d13] text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#c49a45] focus:ring-2 focus:ring-[#c49a45]/10 ${
                    isRTL ? "pr-12 pl-4" : "pl-12 pr-4"
                  }`}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2.5 block text-sm font-medium text-gray-300"
              >
                {t("password")}
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className={`absolute top-1/2 -translate-y-1/2 text-gray-500 ${
                    isRTL ? "right-4" : "left-4"
                  }`}
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={t("passwordPlaceholder")}
                  className={`h-14 w-full rounded-xl border border-white/10 bg-[#080d13] text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#c49a45] focus:ring-2 focus:ring-[#c49a45]/10 ${
                    isRTL ? "pr-12 pl-12" : "pl-12 pr-12"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? t("hidePassword") : t("showPassword")
                  }
                  className={`absolute top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-[#c49a45] ${
                    isRTL ? "left-4" : "right-4"
                  }`}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-400">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="h-4 w-4 accent-[#c49a45]"
              />

              {t("rememberMe")}
            </label>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-400"
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#b98c39] to-[#d8b66c] font-bold text-[#15120b] shadow-lg shadow-[#c49a45]/10 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? t("loading") : t("submit")}</span>

              {isRTL ? (
                <ArrowLeft
                  size={19}
                  className="transition group-hover:-translate-x-1"
                />
              ) : (
                <ArrowRight
                  size={19}
                  className="transition group-hover:translate-x-1"
                />
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-10 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-6 text-xs text-gray-500">
            <ShieldCheck size={16} className="text-[#c49a45]" />

            <span>{t("secureConnection")}</span>

            <span className="mx-1 text-gray-700">•</span>

            <span>{t("copyright")}</span>
          </div>
        </section>
      </div>
    </main>
  );
}
