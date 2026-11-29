import { renderSmsTemplate, type SmsTemplateMap } from "./templates/sms";

export async function sendTemplatedSms<K extends keyof SmsTemplateMap>(params: {
    phoneNumber: string;
    template: K;
    payload: SmsTemplateMap[K];
}) {
    const rendered = renderSmsTemplate(params.template, params.payload);
    const provider = process.env.SMS_PROVIDER ?? "console";

    if (provider === "console" || process.env.NODE_ENV === "development") {
        console.info(
            `[SMS:${provider.toUpperCase()}] To: ${params.phoneNumber} | DLT: ${rendered.dltTemplateId || "N/A"} | Msg: ${rendered.message}`
        );
        return;
    }

    if (provider === "twilio") {
        const accountSid = process.env.TWILIO_ACCOUNT_SID!;
        const authToken = process.env.TWILIO_AUTH_TOKEN!;
        const from = process.env.TWILIO_PHONE_NUMBER!;
        const credentials = Buffer.from(`${accountSid}:${authToken}`).toString("base64");

        const body = new URLSearchParams({
            To: params.phoneNumber,
            From: from,
            Body: rendered.message,
        });

        const res = await fetch(
            `https://twilio.com{accountSid}/Messages.json`,
            {
                method: "POST",
                headers: {
                    Authorization: `Basic ${credentials}`,
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body,
            }
        );

        if (!res.ok) {
            throw new Error(`Twilio SMS failed (${res.status}): ${await res.text()}`);
        }
        return;
    }

    if (provider === "msg91") {
        const authKey = process.env.MSG91_AUTH_KEY!;
        const res = await fetch("https://msg91.com", {
            method: "POST",
            headers: {
                authkey: authKey,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                template_id: rendered.dltTemplateId,
                recipients: [
                    {
                        mobiles: params.phoneNumber.replace(/^\+/, ""),
                        var1: "otp" in params.payload ? params.payload.otp : "",
                    },
                ],
            }),
        });

        if (!res.ok) {
            throw new Error(`MSG91 SMS failed (${res.status}): ${await res.text()}`);
        }
        return;
    }

    throw new Error(`Unsupported SMS_PROVIDER: ${provider}`);
}
