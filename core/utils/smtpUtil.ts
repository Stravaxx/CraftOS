import nodemailer from "nodemailer";

export const smtpUtil = {
  createTransport: () => {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const secure = port === 465;
    const transporter = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
    return transporter;
  }
};
