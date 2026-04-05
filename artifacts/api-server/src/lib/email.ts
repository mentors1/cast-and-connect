import nodemailer from "nodemailer";
import { logger } from "./logger";

const gmailUser = process.env["GMAIL_USER"];
const gmailAppPassword = process.env["GMAIL_APP_PASSWORD"];
const notifyEmail = process.env["NOTIFY_EMAIL"] || gmailUser;

let transporter: nodemailer.Transporter | null = null;

if (gmailUser && gmailAppPassword) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
  });
  logger.info("Email notifications enabled");
} else {
  logger.warn("Email notifications disabled — GMAIL_USER or GMAIL_APP_PASSWORD not set");
}

interface BookingData {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  packageName?: string | null;
  spotName?: string | null;
  guests?: string | null;
  message?: string | null;
}

export async function sendBookingNotification(booking: BookingData): Promise<void> {
  if (!transporter || !notifyEmail) {
    logger.warn("Skipping email notification — not configured");
    return;
  }

  const subject = `New Booking: ${booking.name} — ${booking.packageName || "No package"} on ${booking.date}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; border-radius: 12px; overflow: hidden;">
      <div style="background: #0d2b45; padding: 24px 32px;">
        <h1 style="color: #00aaff; margin: 0; font-size: 22px;">New Booking Request</h1>
        <p style="color: rgba(255,255,255,0.7); margin: 8px 0 0; font-size: 14px;">Cast & Connect</p>
      </div>
      <div style="padding: 32px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #6c757d; font-size: 14px; width: 120px;">Name</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: 600; font-size: 14px;">${booking.name}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #6c757d; font-size: 14px;">Email</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-size: 14px;"><a href="mailto:${booking.email}" style="color: #00aaff;">${booking.email}</a></td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #6c757d; font-size: 14px;">Phone</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-size: 14px;"><a href="tel:${booking.phone}" style="color: #00aaff;">${booking.phone}</a></td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #6c757d; font-size: 14px;">Package</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: 600; font-size: 14px; color: #0d2b45;">${booking.packageName || "No preference"}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #6c757d; font-size: 14px;">Date</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: 600; font-size: 14px;">${booking.date}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #6c757d; font-size: 14px;">Time</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-weight: 600; font-size: 14px;">${booking.time}</td>
          </tr>
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #6c757d; font-size: 14px;">Guests</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-size: 14px;">${booking.guests || "1"}</td>
          </tr>
          ${booking.spotName ? `
          <tr>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; color: #6c757d; font-size: 14px;">Spot</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #e9ecef; font-size: 14px;">${booking.spotName}</td>
          </tr>` : ""}
          ${booking.message ? `
          <tr>
            <td style="padding: 10px 0; color: #6c757d; font-size: 14px; vertical-align: top;">Message</td>
            <td style="padding: 10px 0; font-size: 14px;">${booking.message}</td>
          </tr>` : ""}
        </table>
      </div>
      <div style="padding: 16px 32px; background: #e9ecef; text-align: center;">
        <p style="margin: 0; color: #6c757d; font-size: 12px;">This is an automated notification from your Cast & Connect website.</p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Cast & Connect" <${gmailUser}>`,
      to: notifyEmail,
      subject,
      html,
    });
    logger.info({ to: notifyEmail, name: booking.name }, "Booking notification email sent");
  } catch (err) {
    logger.error({ err }, "Failed to send booking notification email");
  }
}
