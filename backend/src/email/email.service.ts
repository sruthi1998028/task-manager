import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

/**
 * Thin abstraction over email sending.
 * - EMAIL_PROVIDER=resend  -> uses Resend's HTTP API (recommended, works on any host)
 * - EMAIL_PROVIDER=smtp    -> uses Nodemailer + SMTP creds (Gmail app password, etc.)
 * Swap providers purely via env vars — no code changes needed.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger('EmailService');
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    if ((process.env.EMAIL_PROVIDER || 'resend') === 'smtp') {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    }
  }

  private async send(to: string, subject: string, html: string) {
    const from = process.env.EMAIL_FROM || 'Task Manager <onboarding@resend.dev>';

    if (!process.env.RESEND_API_KEY && !this.transporter) {
      // No email provider configured — log instead of crashing the feature.
      this.logger.warn(`Email not sent (no provider configured). To: ${to} | Subject: ${subject}`);
      return;
    }

    if (this.transporter) {
      await this.transporter.sendMail({ from, to, subject, html });
      this.logger.log(`Email sent via SMTP to ${to}: ${subject}`);
      return;
    }

    // Resend HTTP API
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to, subject, html }),
    });

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Resend API error (${res.status}): ${body}`);
    }
    this.logger.log(`Email sent via Resend to ${to}: ${subject}`);
  }

  async sendWelcomeEmail(to: string, name: string) {
    await this.send(
      to,
      'Welcome to Task Manager',
      `<h2>Hi ${name},</h2><p>Your account was created successfully. Start adding tasks to your dashboard!</p>`,
    );
  }

  async sendTaskCreatedEmail(to: string, taskTitle: string) {
    await this.send(
      to,
      `Task created: ${taskTitle}`,
      `<h2>New task created</h2><p>Your task "<strong>${taskTitle}</strong>" was created successfully.</p>`,
    );
  }

  async sendTaskDoneEmail(to: string, taskTitle: string) {
    await this.send(
      to,
      `Task completed: ${taskTitle}`,
      `<h2>Nicely done! 🎉</h2><p>You marked "<strong>${taskTitle}</strong>" as done.</p>`,
    );
  }
}
