const nodemailer = require("nodemailer");

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || "false") === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  return transporter;
}

async function sendOtpEmail(to, code, { userName = "Usuario", expiresMinutes = 10 } = {}) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    const error = new Error("SMTP no configurado. Define SMTP_HOST, SMTP_USER y SMTP_PASS.");
    error.status = 500;
    throw error;
  }

  await getTransporter().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Codigo de verificacion - Core Help Desk",
    text: `Hola ${userName}, tu codigo de verificacion es ${code}. Expira en ${expiresMinutes} minutos. Si no solicitaste este acceso, ignora este mensaje.`,
    html: `
      <div style="background:#f1f5f9;padding:24px 0;font-family:Segoe UI,Arial,sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center">
              <table role="presentation" width="560" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
                <tr>
                  <td style="background:#1e293b;padding:18px 24px;color:#ffffff;font-size:18px;font-weight:600;">
                    Core Help Desk - Verificacion de acceso
                  </td>
                </tr>
                <tr>
                  <td style="padding:24px;color:#0f172a;">
                    <p style="margin:0 0 12px 0;font-size:14px;">Hola <strong>${userName}</strong>,</p>
                    <p style="margin:0 0 16px 0;font-size:14px;line-height:1.5;">
                      Recibimos una solicitud de inicio de sesion. Usa este codigo para completar la autenticacion:
                    </p>
                    <div style="margin:18px 0;padding:14px;border:1px dashed #94a3b8;border-radius:10px;background:#f8fafc;text-align:center;">
                      <span style="font-size:34px;letter-spacing:8px;font-weight:700;color:#0f172a;">${code}</span>
                    </div>
                    <p style="margin:0 0 10px 0;font-size:13px;color:#334155;">
                      Este codigo expira en <strong>${expiresMinutes} minutos</strong>.
                    </p>
                    <p style="margin:0;font-size:12px;color:#64748b;">
                      Si no solicitaste este acceso, ignora este correo.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </div>
    `
  });
}

module.exports = {
  sendOtpEmail
};
