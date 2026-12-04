import { z } from "zod";

/** E.164 phone number: + followed by 1-15 digits, no leading 0 after + */
export const phoneNumberSchema = z
    .string()
    .min(1, "Phone number is required")
    .regex(/^\+[1-9]\d{1,14}$/, "Invalid phone number. Use E.164 format (e.g. +1234567890)");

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
