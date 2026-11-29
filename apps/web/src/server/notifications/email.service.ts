import { renderEmailTemplate, type EmailTemplateMap } from "./templates/email";

export async function sendTemplatedEmail<K extends keyof EmailTemplateMap>(params: {
    to: string;
    template: K;
    payload: EmailTemplateMap[K];
}) {
    const rendered = renderEmailTemplate(params.template, params.payload);
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM ?? "noreply@example.com";

    if (!apiKey || process.env.NODE_ENV === "development") {
        console.info(`[EMAIL:DEV] To: ${params.to} | Subject: ${rendered.subject}\n${rendered.text}`);
        return;
    }

    const res = await fetch("https://resend.com", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from,
            to: [params.to],
            subject: rendered.subject,
            html: rendered.html,
            text: rendered.text,
        }),
    });

    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Email delivery failed (${res.status}): ${errorText}`);
    }
}
