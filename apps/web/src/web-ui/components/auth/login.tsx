"use client";

import * as React from "react";
import { motion } from "motion/react";
import { Eye, EyeOff, Loader2, Lock, Phone } from "lucide-react";

import { Button } from "@/web-ui/components/ui/button";
import { Input } from "@/web-ui/components/ui/input";
import { signIn } from "@/web-ui/lib/auth-client";

/* -------------------------------------------------------------------------- */
/*  Brand & icons                                                             */
/* -------------------------------------------------------------------------- */

function BrandMark() {
    return (
        <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white shadow-sm ring-1 ring-white/20">
                H
            </span>
            <span className="text-base font-semibold tracking-wide uppercase">Hublend</span>
        </div>
    );
}

function GoogleIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
            <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"
            />
            <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.05-3.72 1.05-2.86 0-5.28-1.93-6.15-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
            />
            <path
                fill="#FBBC05"
                d="M5.85 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.35-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.67-2.83Z"
            />
            <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.67 2.84C6.72 7.31 9.14 5.38 12 5.38Z"
            />
        </svg>
    );
}

/* -------------------------------------------------------------------------- */
/*  Split-screen artwork                                                      */
/* -------------------------------------------------------------------------- */

function AuthArt() {
    return (
        <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-700 to-slate-900">
            <div className="absolute left-[-16%] top-[-10%] h-[70%] w-[70%] rounded-full bg-fuchsia-500/40 blur-[120px]" />
            <div className="absolute right-[-12%] top-1/4 h-[55%] w-[55%] rounded-[60%_40%_50%_50%/60%_50%_50%_40%] bg-rose-500/40 blur-[100px]" />
            <div className="absolute bottom-[-12%] left-1/4 h-[55%] w-[60%] rounded-full bg-sky-400/30 blur-[120px]" />
            <div className="absolute left-1/3 top-2/3 h-[40%] w-[40%] rounded-full bg-white/10 blur-[90px]" />

            {/* Grid texture — inline style so it always renders across Tailwind builds */}
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{
                    backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.7) 1px, transparent 1px)",
                    backgroundSize: "44px 44px",
                }}
            />

            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950/80 to-transparent" />
            <div className="absolute bottom-6 left-6 hidden items-center gap-2 text-xs font-medium text-white/85 lg:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>Hublend — Your loan management system</span>
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Credentials form                                                          */
/* -------------------------------------------------------------------------- */

interface CredentialsFormProps {
    phoneNumber: string;
    setPhoneNumber: (value: string) => void;
    password: string;
    setPassword: (value: string) => void;
    onSubmit: (e: React.FormEvent) => Promise<void>;
    isLoading: boolean;
}

function CredentialsForm({
    phoneNumber,
    setPhoneNumber,
    password,
    setPassword,
    onSubmit,
    isLoading,
}: CredentialsFormProps) {
    const [showPassword, setShowPassword] = React.useState(false);

    return (
        <form onSubmit={onSubmit} className="space-y-3">
            <div className="relative">
                <label htmlFor="phone" className="sr-only">
                    Mobile number
                </label>
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="10-digit mobile number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    maxLength={10}
                    required
                    autoComplete="tel"
                    autoCapitalize="none"
                    autoCorrect="off"
                    className="h-11 pl-10"
                />
            </div>

            <div className="relative">
                <label htmlFor="password" className="sr-only">
                    Password
                </label>
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="h-11 pl-10 pr-10"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                    {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                    ) : (
                        <Eye className="h-4 w-4" />
                    )}
                </button>
            </div>

            <Button type="submit" className="h-11 w-full" disabled={isLoading}>
                {isLoading ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Signing in…
                    </>
                ) : (
                    "Log in"
                )}
            </Button>
        </form>
    );
}

/* -------------------------------------------------------------------------- */
/*  OTP form (2FA step)                                                        */
/* -------------------------------------------------------------------------- */

interface OtpFormProps {
    phoneNumber: string;
    otp: string;
    setOtp: (value: string) => void;
    onSubmit: (e: React.FormEvent) => Promise<void>;
    isLoading: boolean;
}

function OtpForm({ phoneNumber, otp, setOtp, onSubmit, isLoading }: OtpFormProps) {
    return (
        <div className="space-y-4">
            <div className="space-y-1.5 text-center">
                <h3 className="text-lg font-semibold">Two-factor authentication</h3>
                <p className="text-sm text-muted-foreground">
                    Enter the 6-digit code sent to{" "}
                    <span className="font-medium text-foreground">{phoneNumber}</span>.
                </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-3">
                <label htmlFor="otp" className="sr-only">
                    Verification code
                </label>
                <Input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    required
                    className="h-11 text-center font-mono text-lg tracking-[0.5em]"
                />

                <Button type="submit" className="h-11 w-full" disabled={isLoading}>
                    {isLoading ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Verifying…
                        </>
                    ) : (
                        "Verify code"
                    )}
                </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
                Didn&rsquo;t receive the code?
            </p>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Auth card                                                                  */
/* -------------------------------------------------------------------------- */

interface LoginCardProps {
    step: "login" | "otp";
    phoneNumber: string;
    setPhoneNumber: (value: string) => void;
    password: string;
    setPassword: (value: string) => void;
    otp: string;
    setOtp: (value: string) => void;
    onPhonePasswordSubmit: (e: React.FormEvent) => Promise<void>;
    onOtpSubmit: (e: React.FormEvent) => Promise<void>;
    onGoogleLogin: () => Promise<void>;
    isLoading: boolean;
    error: string | null;
}

function LoginCard({
    step,
    phoneNumber,
    setPhoneNumber,
    password,
    setPassword,
    otp,
    setOtp,
    onPhonePasswordSubmit,
    onOtpSubmit,
    onGoogleLogin,
    isLoading,
    error,
}: LoginCardProps) {
    return (
        <div className="w-full space-y-6">
            <div className="space-y-4">
                <BrandMark />
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        Welcome back
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Log in to your Hublend account to continue.
                    </p>
                </div>
            </div>

            {/* {step === "login" && (
                <>
                    <Button
                        type="button"
                        variant="outline"
                        className="h-11 w-full font-medium"
                        onClick={onGoogleLogin}
                        disabled={isLoading}
                    >
                        <GoogleIcon className="h-4 w-4" />
                        Login with Google
                    </Button>

                    <div className="flex items-center gap-3">
                        <span className="h-px flex-1 bg-border" />
                        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            or
                        </span>
                        <span className="h-px flex-1 bg-border" />
                    </div>
                </>
            )} */}

            {error && (
                <div
                    role="alert"
                    className="rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                    {error}
                </div>
            )}

            {step === "login" ? (
                <CredentialsForm
                    phoneNumber={phoneNumber}
                    setPhoneNumber={setPhoneNumber}
                    password={password}
                    setPassword={setPassword}
                    onSubmit={onPhonePasswordSubmit}
                    isLoading={isLoading}
                />
            ) : (
                <OtpForm
                    phoneNumber={phoneNumber}
                    otp={otp}
                    setOtp={setOtp}
                    onSubmit={onOtpSubmit}
                    isLoading={isLoading}
                />
            )}

            <div className="space-y-2.5 text-center">
                <p className="text-sm">
                    <a
                        href="/forgot-password"
                        className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                        Forgot password?
                    </a>
                </p>
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

export function LoginPage() {
    const [step, setStep] = React.useState<"login" | "otp">("login");
    const [phoneNumber, setPhoneNumber] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [otp, setOtp] = React.useState("");
    const [isLoading, setIsLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const handlePhonePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const response = await fetch("/api/v1/auth/login/phone-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phoneNumber, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "Login failed");
                return;
            }

            // Password verified — proceed to the mobile OTP (2FA) step
            if (data.requires2FA) {
                setStep("otp");
                return;
            }

            window.location.href = "/dashboard";
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError(null);
        setIsLoading(true);

        try {
            const { error: authError } = await signIn.social({
                provider: "google",
                callbackURL: "/dashboard",
            });

            if (authError) {
                setError(authError.message || "Google login failed");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const response = await fetch("/api/v1/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phoneNumber, otp }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || "OTP verification failed");
                return;
            }

            window.location.href = "/dashboard";
        } catch (err) {
            setError(err instanceof Error ? err.message : "An unexpected error occurred");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="flex min-h-svh flex-col bg-background text-foreground lg:flex-row">
            {/* Art: compact banner on mobile, full-height panel on desktop */}
            <div className="relative h-48 shrink-0 overflow-hidden sm:h-56 lg:order-2 lg:h-auto lg:min-h-svh lg:w-1/2">
                <AuthArt />
            </div>

            {/* Form side */}
            <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:order-1 lg:w-1/2 lg:flex-none lg:py-16">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="w-full max-w-md"
                >
                    <LoginCard
                        step={step}
                        phoneNumber={phoneNumber}
                        setPhoneNumber={setPhoneNumber}
                        password={password}
                        setPassword={setPassword}
                        otp={otp}
                        setOtp={setOtp}
                        onPhonePasswordSubmit={handlePhonePasswordSubmit}
                        onOtpSubmit={handleOtpSubmit}
                        onGoogleLogin={handleGoogleLogin}
                        isLoading={isLoading}
                        error={error}
                    />
                </motion.div>
            </div>
        </main>
    );
}
