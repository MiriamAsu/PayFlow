import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "../config/email.js";
import User from "../models/User.js";

function createToken(userId) {
  return jwt.sign(
    {
      userId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

export async function register(req, res) {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "Please fill in all fields",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    const phoneDigits = normalizedPhone.replace(/\D/g, "");

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return res.status(400).json({
        message: "Please enter a valid phone number",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const verificationToken = crypto.randomBytes(32).toString("hex");

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      password: hashedPassword,
      emailVerified: false,
      emailVerificationToken: crypto
        .createHash("sha256")
        .update(verificationToken)
        .digest("hex"),
      emailVerificationExpires: Date.now() + 15 * 60 * 1000,
    });

    const verificationLink =
      `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

    try {
      await sendVerificationEmail(user.email, verificationLink);
    } catch (emailError) {
      await User.deleteOne({ _id: user._id });
      throw emailError;
    }

    return res.status(201).json({
      message: "Registration successful! Please check your email to verify your account.",
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    return res.status(500).json({
      message: "Registration failed. Please try again.",
    });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Require email verification before login
    if (user.emailVerified === false) {
      return res.status(403).json({
        message: "Please verify your email address before signing in. Check your inbox for the verification link.",
      });
    }

    const token = createToken(user._id.toString());

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        walletBalance: user.walletBalance,
      },
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      message: "Login failed",
    });
  }
}

export async function me(req, res) {

  try {
    const user =
      await User.findById(
        req.userId
      ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.json({
      user,
    });
  } catch (error) {
    console.error(
      "ME ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load profile",
    });
  }
}
// REQUEST PASSWORD RESET
export async function forgotPassword(req, res) {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: "Email address is required.",
      });
    }

    const user = await User.findOne({ email });

    const successMessage =
      "If an account exists with that email, password reset instructions will be sent.";

    if (!user) {
      return res.json({ message: successMessage });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.passwordResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.passwordResetExpires =
      Date.now() + 15 * 60 * 1000;

    await user.save();
    const resetLink =
      `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    try {
      await sendPasswordResetEmail(user.email, resetLink);
    } catch (emailError) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      throw emailError;
    }

    return res.json({ message: successMessage });
  } catch (error) {
    console.error("FORGOT PASSWORD ERROR:", error);

    return res.status(500).json({
      message: "Unable to process your request. Please try again.",
    });
  }
}


// RESET PASSWORD
export async function resetPassword(req, res) {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        message: "Token and new password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters.",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select("+passwordResetToken +passwordResetExpires");

    if (!user) {
      return res.status(400).json({
        message: "Password reset link is invalid or has expired.",
      });
    }

    user.password = await bcrypt.hash(password, 12);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    return res.json({
      message: "Password reset successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error.message);

    return res.status(500).json({
      message: "Unable to reset password. Please try again.",
    });
  }
}
// VERIFY EMAIL ADDRESS
export async function verifyEmail(req, res) {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        message: "Verification token is required.",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    }).select(
      "+emailVerificationToken +emailVerificationExpires"
    );

    if (!user) {
      return res.status(400).json({
        message: "Verification link is invalid or has expired.",
      });
    }

    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;

    await user.save();

    return res.json({
      message: "Email verified successfully! You can now sign in.",
    });

  } catch (error) {
    console.error("EMAIL VERIFICATION ERROR:", error);

    return res.status(500).json({
      message: "Unable to verify email. Please try again.",
    });
  }
}
export async function resendVerificationEmail(req, res) {
  try {
    const normalizedEmail = req.body.email
      ?.trim()
      .toLowerCase();

    if (!normalizedEmail) {
      return res.status(400).json({
        message: "Email address is required.",
      });
    }

    const user = await User.findOne({
      email: normalizedEmail,
    });

    const message =
      "If your account exists and is not verified, a new verification email will be sent.";

    if (!user || user.emailVerified === true) {
      return res.status(200).json({ message });
    }

    const verificationToken =
      crypto.randomBytes(32).toString("hex");

    user.emailVerificationToken =
      crypto
        .createHash("sha256")
        .update(verificationToken)
        .digest("hex");

    user.emailVerificationExpires =
      Date.now() + 15 * 60 * 1000;

    await user.save();

    const verificationLink =
      `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;

    try {
      await sendVerificationEmail(
        user.email,
        verificationLink
      );
    } catch (emailError) {
      user.emailVerificationToken = undefined;
      user.emailVerificationExpires = undefined;

      await user.save();

      throw emailError;
    }

    return res.status(200).json({ message });

  } catch (error) {
    console.error(
      "RESEND VERIFICATION ERROR:",
      error
    );

    return res.status(500).json({
      message: "Unable to resend verification email.",
    });
  }
}