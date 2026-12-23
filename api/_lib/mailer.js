const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

/**
 * Sends a 6-digit OTP email through the Brevo REST API.
 * Never logs the code or API key.
 */
export async function sendOtpEmail({ to, code, brandName = 'Acadkart' }) {
  const apiKey = process.env.BREVO_API_KEY;
  const fromEmail = process.env.MAIL_FROM_EMAIL;
  const fromName = process.env.MAIL_FROM_NAME || brandName;

  if (!apiKey || !fromEmail) {
    throw new Error('Mail service is not configured');
  }

  const subject = `${code} is your ${brandName} verification code`;
  const textContent = [
    `Your ${brandName} verification code is: ${code}`,
    '',
    'This code expires in 10 minutes.',
    '',
    "If you didn't request this, ignore this email.",
  ].join('\n');

  const htmlContent = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background-color:#faf6ee;color:#593c8f;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;">
    <div style="max-width:460px;margin:0 auto;background-color:#faf6ee;border:1px solid #593c8f;border-radius:14px;padding:32px;">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#593c8f;">${brandName}</p>
      <h1 style="margin:0 0 12px;font-size:22px;line-height:1.25;color:#593c8f;">Verify your email</h1>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.5;color:#593c8f;">
        Use the 6-digit code below to finish verifying your student account:
      </p>
      <div style="background-color:#a8d5ba;border:1px solid #593c8f;border-radius:12px;padding:18px;text-align:center;margin:0 0 24px;">
        <span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:700;letter-spacing:0.28em;color:#593c8f;">${code}</span>
      </div>
      <p style="margin:0 0 8px;font-size:14px;color:#593c8f;">This code expires in 10 minutes.</p>
      <p style="margin:0;font-size:13px;color:#593c8f;opacity:0.75;">If you didn't request this, ignore this email.</p>
    </div>
  </body>
</html>`;

  const res = await fetch(BREVO_ENDPOINT, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: { name: fromName, email: fromEmail },
      to: [{ email: to }],
      subject,
      textContent,
      htmlContent,
    }),
  });

  if (!res.ok) {
    let reason = '';
    try {
      const errBody = await res.json();
      reason = errBody?.code || errBody?.message || '';
    } catch {
      reason = '';
    }
    console.error('[mailer] Brevo rejected request:', { status: res.status, reason });
    throw new Error(`Brevo send failed with status ${res.status}`);
  }
}
