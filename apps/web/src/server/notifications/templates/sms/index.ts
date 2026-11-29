import { renderAlertSms, type AlertSmsPayload } from "./alert.sms";
import { renderOtpSms, type OtpSmsPayload } from "./otp.sms";

export type SmsTemplateMap = {
    otp: OtpSmsPayload;
    alert: AlertSmsPayload;
};

export function renderSmsTemplate<K extends keyof SmsTemplateMap>(
    template: K,
    payload: SmsTemplateMap[K]
) {
    switch (template) {
        case "otp":
            return renderOtpSms(payload as OtpSmsPayload);
        case "alert":
            return renderAlertSms(payload as AlertSmsPayload);
    }
}
