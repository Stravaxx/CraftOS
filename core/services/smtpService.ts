import nodemailer from "nodemailer";
import { smtpUtil } from "../utils/smtpUtil";

const transporter = smtpUtil.createTransport();

export const smtpService = {
  async sendMail(to: string, subject: string, html: string, text?: string) {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || "noreply@mcpanel.local",
      to,
      subject,
      html,
      text: text || undefined
    });
    return info;
  },

  async sendPasswordReset(email: string, token: string) {
    const url = `${process.env.APP_URL || "http://localhost:3000"}/reset-password?token=${token}`;
    const html = `<p>Pour réinitialiser votre mot de passe, cliquez <a href="${url}">ici</a>.</p>`;
    await this.sendMail(email, "Réinitialisation de mot de passe", html);
  }
};
