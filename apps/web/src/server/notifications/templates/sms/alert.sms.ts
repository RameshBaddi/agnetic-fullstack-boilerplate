export interface AlertSmsPayload {
    title: string;
    detail: string;
}

export function renderAlertSms({ title, detail }: AlertSmsPayload) {
    return {
        message: `Hublend Alert - ${title}: ${detail}`,
        dltTemplateId: process.env.MSG91_ALERT_TEMPLATE_ID ?? "",
    };
}
