import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

type ContactPayload = {
  name?: unknown;
  surname?: unknown;
  company?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown;
  kvkkAccepted?: unknown;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(request: Request) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT ?? "465");
  const smtpSecure = process.env.SMTP_SECURE !== "false";
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const mailFrom = process.env.MAIL_FROM ?? smtpUser;

  if (!smtpHost || !Number.isInteger(smtpPort) || !smtpUser || !smtpPass || !mailFrom) {
    console.error("Contact form email environment variables are missing.");
    return NextResponse.json(
      { error: "E-posta servisi henüz yapılandırılmamış." },
      { status: 503 },
    );
  }

  let payload: ContactPayload;

  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }

  // Gerçek kullanıcıların görmediği alan doluysa bot isteğini sessizce kabul et.
  if (cleanText(payload.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const name = cleanText(payload.name, 80);
  const surname = cleanText(payload.surname, 80);
  const company = cleanText(payload.company, 120);
  const email = cleanText(payload.email, 254).toLowerCase();
  const message = cleanText(payload.message, 5000);
  const kvkkAccepted = payload.kvkkAccepted === "on" || payload.kvkkAccepted === true;

  if (
    name.length < 2 ||
    surname.length < 2 ||
    !EMAIL_PATTERN.test(email) ||
    message.length < 10 ||
    !kvkkAccepted
  ) {
    return NextResponse.json(
      { error: "Lütfen form alanlarını geçerli şekilde doldurun." },
      { status: 400 },
    );
  }

  const fullName = `${name} ${surname}`;
  const safeName = escapeHtml(fullName);
  const safeCompany = escapeHtml(company || "Belirtilmedi");
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replaceAll("\n", "<br />");
  const subjectLabel = (company || fullName).replace(/[\r\n]+/g, " ");

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  try {
    await transporter.sendMail({
      from: `ION Watcher Web <${mailFrom}>`,
      to: smtpUser,
      replyTo: email,
      subject: `ION Watcher iletişim talebi — ${subjectLabel}`,
      html: `
        <h2>ION Watcher web sitesi iletişim formu</h2>
        <p><strong>Ad Soyad:</strong> ${safeName}</p>
        <p><strong>Şirket:</strong> ${safeCompany}</p>
        <p><strong>E-posta:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
        <p><strong>Mesaj:</strong></p>
        <p>${safeMessage}</p>
      `,
      text: `ION Watcher web sitesi iletişim formu\n\nAd Soyad: ${fullName}\nŞirket: ${company || "Belirtilmedi"}\nE-posta: ${email}\n\nMesaj:\n${message}`,
    });
  } catch (error) {
    console.error("SMTP contact email error:", error);
    return NextResponse.json(
      { error: "Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
