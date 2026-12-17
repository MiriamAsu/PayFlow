import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },
    emailVerified: {
      type: Boolean,
      default: true,
  },

    emailVerificationToken: {
      type: String,
      select: false,
  },

    emailVerificationExpires: {
      type: Date,
      select: false,
  },
  
    walletBalance: {
      type: Number,
      default: 0,
      min: 0,
    },

    passwordResetToken: {
      type: String,
      select: false,
    },

    passwordResetExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("User", userSchema);