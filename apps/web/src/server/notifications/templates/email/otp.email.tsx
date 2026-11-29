import { renderBaseEmailLayout } from "./base.layout";

export interface OtpEmailPayload {
    otp: string;
    expiresInMinutes?: number;
}

export function renderOtpEmail({ otp, expiresInMinutes = 5 }: OtpEmailPayload) {
    const subject = `${otp} is your verification code`;
    const text = `Your verification code is ${otp}. It expires in ${expiresInMinutes} minutes.`;
    const html = renderBaseEmailLayout({
        title: subject,
        previewText: `Use code ${otp} to verify your account.`,
        bodyHtml: `
      <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;">Verify your email</h1>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.5;color:#3f3f46;">
        Enter the following 6-digit code to continue. This code expires in ${expiresInMinutes} minutes.
      </p>
      <div style="background-color:#f4f4f5;border-radius:8px;padding:16px;text-align:center;letter-spacing:6px;font-size:28px;font-weight:700;font-family:monospace;">
        ${otp}
      </div>
    `,
    });

    return { subject, text, html };
}
