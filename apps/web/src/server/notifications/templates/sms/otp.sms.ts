export interface OtpSmsPayload {
    otp: string;
    expiresInMinutes?: number;
}

export function renderOtpSms({ otp, expiresInMinutes = 5 }: OtpSmsPayload) {
    return {
        message: `Your Hublend verification code is ${otp}. Valid for ${expiresInMinutes} minutes. Do not share this code.`,
        dltTemplateId: process.env.MSG91_OTP_TEMPLATE_ID ?? "",
    };
}
