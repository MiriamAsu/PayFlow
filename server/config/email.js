import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  connectionTimeout: 20000,
  greetingTimeout: 20000,
  socketTimeout: 30000,
});

export async function sendPasswordResetEmail(email, resetLink) {
  return transporter.sendMail({
    from: `"PayFlow" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Reset Your PayFlow Password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
        <h2>Password Reset Request</h2>
        <p>We received a request to reset your PayFlow password.</p>
        <p>Click the button below to choose a new password:</p>
        <a href="${resetLink}" style="display: inline-block; padding: 12px 20px; background: #16a34a; color: white; text-decoration: none; border-radius: 8px;">
          Reset Password
        </a>
        <p>This link expires in 15 minutes.</p>
        <p>If you did not request this reset, you can ignore this email.</p>
        <p>PayFlow Team</p>
      </div>
    `,
  });
}
// SEND EMAIL VERIFICATION LINK
export async function sendVerificationEmail(email, verificationLink) {
  const result = await transporter.sendMail({
    from: `"PayFlow" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify Your PayFlow Email Address",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
        <h2>Welcome to PayFlow!</h2>
        <p>Thank you for creating a PayFlow account.</p>
        <p>Please verify your email address by clicking below:</p>
        <a href="${verificationLink}" style="display: inline-block; padding: 12px 20px; background: #16a34a; color: white; text-decoration: none; border-radius: 8px;">
          Verify Email Address
        </a>
        <p>This verification link expires in 15 minutes.</p>
        <p>PayFlow Team</p>
      </div>
    `,
  });

  console.log("VERIFICATION EMAIL RESULT:", {
    accepted: result.accepted,
    rejected: result.rejected,
    response: result.response,
    messageId: result.messageId,
  });

  return result;
}