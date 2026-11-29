import { renderOtpEmail, type OtpEmailPayload } from "./otp.email";
import { renderWelcomeEmail, type WelcomeEmailPayload } from "./welcome.email";

export type EmailTemplateMap = {
    otp: OtpEmailPayload;
    welcome: WelcomeEmailPayload;
};

export function renderEmailTemplate<K extends keyof EmailTemplateMap>(
    template: K,
    payload: EmailTemplateMap[K]
) {
    switch (template) {
        case "otp":
            return renderOtpEmail(payload as OtpEmailPayload);
        case "welcome":
            return renderWelcomeEmail(payload as WelcomeEmailPayload);
    }
}
