import nodemailer from 'nodemailer';
import { logger } from './logger';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const fromEmail = process.env.FROM_EMAIL || 'noreply@cryptowallet.com';
const appName = 'CryptoWallet';

export const sendVerificationEmail = async (email: string, token: string): Promise<void> => {
  const verifyUrl = `${process.env.FRONTEND_URL}/auth/verify-email?token=${token}`;
  await transporter.sendMail({
    from: `"${appName}" <${fromEmail}>`,
    to: email,
    subject: `Verify your ${appName} account`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto;">
        <h2 style="color: #6366f1;">Verify Your Email</h2>
        <p>Click the button below to verify your email address.</p>
        <a href="${verifyUrl}" style="background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; margin: 16px 0;">
          Verify Email
        </a>
        <p style="color: #666;">If you did not create an account, please ignore this email.</p>
        <p style="color: #666; font-size: 12px;">Link expires in 24 hours.</p>
      </div>
    `,
  });
  logger.info(`Verification email sent to ${email}`);
};

export const sendPasswordResetEmail = async (email: string, token: string): Promise<void> => {
  const resetUrl = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;
  await transporter.sendMail({
    from: `"${appName}" <${fromEmail}>`,
    to: email,
    subject: `Reset your ${appName} password`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto;">
        <h2 style="color: #6366f1;">Reset Your Password</h2>
        <p>You requested a password reset. Click the link below:</p>
        <a href="${resetUrl}" style="background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; margin: 16px 0;">
          Reset Password
        </a>
        <p style="color: #666;">If you didn't request this, ignore this email. Link expires in 1 hour.</p>
      </div>
    `,
  });
};

export const sendDepositApprovedEmail = async (email: string, amount: number, convertedAmount: number): Promise<void> => {
  await transporter.sendMail({
    from: `"${appName}" <${fromEmail}>`,
    to: email,
    subject: `Deposit of $${amount} approved — ${appName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto;">
        <h2 style="color: #22c55e;">Deposit Approved ✓</h2>
        <p>Your fiat deposit has been approved and converted to USDT.</p>
        <table style="width:100%; border-collapse: collapse; margin: 16px 0;">
          <tr><td style="padding:8px; background:#f3f4f6;"><strong>Fiat Amount</strong></td><td style="padding:8px;">$${amount} USD</td></tr>
          <tr><td style="padding:8px; background:#f3f4f6;"><strong>USDT Credited</strong></td><td style="padding:8px;">${convertedAmount} USDT</td></tr>
        </table>
        <p>Your wallet has been updated. Log in to view your balance.</p>
      </div>
    `,
  });
};
