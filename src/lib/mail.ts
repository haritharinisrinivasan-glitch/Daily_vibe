import nodemailer, { type Transporter } from "nodemailer";

const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const MAIL_FROM =
  process.env.MAIL_FROM || (SMTP_USER ? `Daily Vibe <${SMTP_USER}>` : "Daily Vibe <no-reply@dailyvibe.app>");

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

let transporter: Transporter | null = null;

/** True when the SMTP credentials are present. */
export function isMailConfigured() {
  return Boolean(SMTP_USER && SMTP_PASS);
}

function getTransporter() {
  if (!isMailConfigured()) {
    throw new Error("Email is not configured. Set SMTP_USER and SMTP_PASS in .env.local.");
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }

  return transporter;
}

/** Verifies the SMTP credentials (used by the health check script). */
export async function verifyMailer() {
  return getTransporter().verify();
}

export function buildResetUrl(token: string) {
  return `${APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
}

export function buildResetEmailHtml({
  name,
  resetUrl,
  expiresInMinutes,
}: {
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
}) {
  const firstName = (name || "there").trim().split(" ")[0];

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Reset your Daily Vibe password</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F7F5ED;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F7F5ED;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#FFFFFF;border:1px solid #E8E7D8;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="background-color:#34452E;padding:24px 28px;">
                <span style="color:#F7F5ED;font-size:18px;font-weight:700;letter-spacing:-0.01em;">
                  Daily <span style="color:#AEC09B;">Vibe</span>
                </span>
              </td>
            </tr>

            <tr>
              <td style="padding:32px 28px 8px 28px;">
                <h1 style="margin:0;color:#262B23;font-size:22px;line-height:1.3;font-weight:700;">
                  Reset your password
                </h1>
                <p style="margin:12px 0 0 0;color:#777B70;font-size:14px;line-height:1.6;">
                  Hi ${escapeHtml(firstName)}, we received a request to reset the password for your
                  Daily Vibe account. Tap the button below to choose a new one.
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:24px 28px 8px 28px;">
                <a href="${resetUrl}"
                   style="display:inline-block;background-color:#34452E;color:#F7F5ED;text-decoration:none;font-size:14px;font-weight:600;padding:13px 22px;border-radius:12px;">
                  Set a new password
                </a>
              </td>
            </tr>

            <tr>
              <td style="padding:16px 28px 0 28px;">
                <p style="margin:0;color:#777B70;font-size:12px;line-height:1.6;">
                  This link expires in ${expiresInMinutes} minutes and can be used once.
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:20px 28px 0 28px;">
                <p style="margin:0;color:#9DA197;font-size:11px;line-height:1.6;">
                  Button not working? Copy this link into your browser:
                </p>
                <p style="margin:6px 0 0 0;font-size:11px;line-height:1.6;word-break:break-all;">
                  <a href="${resetUrl}" style="color:#65764B;text-decoration:underline;">${resetUrl}</a>
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:24px 28px 32px 28px;">
                <div style="border-top:1px solid #E8E7D8;padding-top:16px;">
                  <p style="margin:0;color:#9DA197;font-size:11px;line-height:1.6;">
                    If you didn&rsquo;t ask to reset your password, you can safely ignore this email —
                    your password will not change.
                  </p>
                </div>
              </td>
            </tr>
          </table>

          <p style="margin:16px 0 0 0;color:#9DA197;font-size:10px;">
            Daily Vibe &middot; Mindful productivity, one day at a time.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildResetEmailText({
  name,
  resetUrl,
  expiresInMinutes,
}: {
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
}) {
  const firstName = (name || "there").trim().split(" ")[0];
  return [
    `Hi ${firstName},`,
    "",
    "We received a request to reset your Daily Vibe password.",
    "Open this link to choose a new one:",
    resetUrl,
    "",
    `This link expires in ${expiresInMinutes} minutes and can be used once.`,
    "",
    "If you didn't request this, you can ignore this email — your password stays the same.",
    "",
    "— Daily Vibe",
  ].join("\n");
}

export async function sendPasswordResetEmail({
  to,
  name,
  token,
  expiresInMinutes,
}: {
  to: string;
  name: string;
  token: string;
  expiresInMinutes: number;
}) {
  const resetUrl = buildResetUrl(token);

  const info = await getTransporter().sendMail({
    from: MAIL_FROM,
    to,
    subject: "Reset your Daily Vibe password",
    text: buildResetEmailText({ name, resetUrl, expiresInMinutes }),
    html: buildResetEmailHtml({ name, resetUrl, expiresInMinutes }),
  });

  return { resetUrl, messageId: info.messageId };
}

/** Prevents user-provided names from breaking the HTML email. */
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
