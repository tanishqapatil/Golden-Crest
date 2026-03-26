type SendEmailOptions = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
};

type DrawResultEmailOptions = {
  email: string;
  fullName?: string | null;
  drawLabel: string;
  winningNumbers: number[];
  matchCount: number;
  prizeAmount: number;
};

type WelcomeEmailOptions = {
  email: string;
  fullName?: string | null;
};

function getResendConfig() {
  return {
    apiKey: process.env.RESEND_API_KEY ?? "",
    fromEmail: process.env.RESEND_FROM_EMAIL ?? "",
  };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
  const { apiKey, fromEmail } = getResendConfig();

  if (!apiKey || !fromEmail) {
    return { skipped: true };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend error: ${body}`);
  }

  return response.json();
}

export async function sendWelcomeEmail({
  email,
  fullName,
}: WelcomeEmailOptions) {
  const name = fullName?.trim() || "there";
  const safeName = escapeHtml(name);

  return sendEmail({
    to: email,
    subject: "Welcome to Workspace Portal",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
        <h1 style="margin-bottom: 12px;">Welcome, ${safeName}</h1>
        <p>Your account is ready. You can now sign in, choose a subscription, add scores, and manage your dashboard.</p>
        <p>Thanks for joining Workspace Portal.</p>
      </div>
    `,
    text: `Welcome, ${name}. Your account is ready and you can now sign in to Workspace Portal.`,
  });
}

export async function sendDrawResultEmail({
  email,
  fullName,
  drawLabel,
  winningNumbers,
  matchCount,
  prizeAmount,
}: DrawResultEmailOptions) {
  const name = fullName?.trim() || "there";
  const safeName = escapeHtml(name);
  const prize = formatCurrency(prizeAmount);
  const winningNumbersText = winningNumbers.join(", ");
  const resultLine =
    matchCount >= 3
      ? `You matched ${matchCount} number${matchCount === 1 ? "" : "s"} and won ${prize}.`
      : "You did not land in a winning tier this month.";

  return sendEmail({
    to: email,
    subject: `Draw results for ${drawLabel}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
        <h1 style="margin-bottom: 12px;">Draw results for ${escapeHtml(drawLabel)}</h1>
        <p>Hello ${safeName},</p>
        <p>${escapeHtml(resultLine)}</p>
        <p>Winning numbers: ${escapeHtml(winningNumbersText)}</p>
      </div>
    `,
    text: `Hello ${name}, ${resultLine} Winning numbers: ${winningNumbersText}.`,
  });
}
