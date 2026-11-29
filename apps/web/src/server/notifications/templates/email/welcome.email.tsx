import { renderBaseEmailLayout } from "./base.layout";

export interface WelcomeEmailPayload {
    name: string;
}

export function renderWelcomeEmail({ name }: WelcomeEmailPayload) {
    const subject = "Welcome to Hublend";
    const text = `Hi ${name}, welcome to Hublend! Your account is ready.`;
    const html = renderBaseEmailLayout({
        title: subject,
        previewText: `Hi ${name}, your account is ready.`,
        bodyHtml: `
      <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;">Welcome, ${name}!</h1>
      <p style="margin:0;font-size:14px;line-height:1.5;color:#3f3f46;">
        Your account has been created and is ready to use across Web and Mobile.
      </p>
    `,
    });

    return { subject, text, html };
}
