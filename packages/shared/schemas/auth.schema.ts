import { z } from "zod";

/**
 * A 10-digit mobile number stored in its canonical, country-code-less local
 * form (e.g. "9876543210"). Users type the number WITHOUT the `+91` country
 * code; any leading `+91` / `91` / `0` that slips through (e.g. from a paste)
 * is stripped by {@link normalizeMobileNumber} before validation so Web and
 * mobile always resolve to the same value.
 */
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

/**
 * Normalizes a user-entered mobile number to its canonical 10-digit local form.
 * Removes spaces, dashes, parentheses and an optional leading `+91` / `91` / `0`
 * prefix so numbers typed with or without the country code are equivalent.
 * Pure, platform-agnostic helper — safe to reuse on Web and in React Native.
 */
export function normalizeMobileNumber(input: string): string {
    const digits = input.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
    return digits;
}

/** 10-digit local mobile number (no country code), e.g. "9876543210". */
export const phoneNumberSchema = z
    .string()
    .trim()
    .min(1, "Mobile number is required")
    .transform(normalizeMobileNumber)
    .refine((value) => INDIAN_MOBILE_REGEX.test(value), {
        message: "Enter a valid 10-digit mobile number (without +91)",
    });

export const otpSchema = z
    .string()
    .min(1, "OTP is required")
    .regex(/^\d{6}$/, "OTP must be exactly 6 digits");

export const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters");

export const nameSchema = z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters")
    .optional();

export const sendOtpSchema = z.object({
    phoneNumber: phoneNumberSchema,
});

export const verifyOtpSchema = z.object({
    phoneNumber: phoneNumberSchema,
    otp: otpSchema,
});

export const registerSchema = z.object({
    phoneNumber: phoneNumberSchema,
    otp: otpSchema,
    password: passwordSchema,
    name: nameSchema,
});

export const loginPhonePasswordSchema = z.object({
    phoneNumber: phoneNumberSchema,
    password: passwordSchema,
});

export const sendResetOtpSchema = z.object({
    phoneNumber: phoneNumberSchema,
});

export const resetPasswordSchema = z.object({
    phoneNumber: phoneNumberSchema,
    otp: otpSchema,
    newPassword: passwordSchema,
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginPhonePasswordInput = z.infer<typeof loginPhonePasswordSchema>;
export type SendResetOtpInput = z.infer<typeof sendResetOtpSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
