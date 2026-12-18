import crypto from "crypto";

import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

import {
  fulfillFunding,
} from "../services/WalletService.js";

const PAYSTACK_SECRET_KEY =
  process.env.PAYSTACK_SECRET_KEY;

/*
 * ==========================================
 * GET WALLET
 * GET /api/wallet
 * ==========================================
 */
export async function getWallet(req, res) {
  try {
    const user = await User.findById(
      req.userId
    ).select("walletBalance");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.json({
      balance: Number(
        user.walletBalance || 0
      ),
    });
  } catch (error) {
    console.error(
      "GET WALLET ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to retrieve wallet",
    });
  }
}

/*
 * ==========================================
 * INITIALIZE FUNDING
 * POST /api/wallet/fund
 * ==========================================
 */
export async function initializeFunding(
  req,
  res
) {
  try {
    if (!PAYSTACK_SECRET_KEY) {
      console.error(
        "PAYSTACK_SECRET_KEY is missing"
      );

      return res.status(500).json({
        message:
          "Paystack is not configured on the server",
      });
    }

    const user = await User.findById(
      req.userId
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isSafeInteger(amount * 100)
    ) {
      return res.status(400).json({
        message:
          "A valid funding amount is required",
      });
    }

    const amountInKobo = Math.round(
      amount * 100
    );

    /*
     * Create a unique reference.
     */
    const reference =
      `wallet_${Date.now()}_${crypto
        .randomBytes(4)
        .toString("hex")}`;

    /*
     * Create pending transaction BEFORE
     * sending the customer to Paystack.
     */
    const transaction =
      await Transaction.create({
        user: user._id,
        type: "funding",
        direction: "credit",
        amount,
        description: "Wallet funding",
        reference,
        status: "pending",
        metadata: {
          source: "paystack",
          purpose: "wallet_funding",
        },
      });

    /*
     * Initialize Paystack.
     */
    const paystackResponse =
      await fetch(
        "https://api.paystack.co/transaction/initialize",
        {
          method: "POST",
          headers: {
            Authorization:
              `Bearer ${PAYSTACK_SECRET_KEY}`,
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            email: user.email,
            amount: amountInKobo,
            reference,

            callback_url:
              process.env.CLIENT_URL ||
              "http://localhost:5173",

            metadata: {
              userId:
                user._id.toString(),

              transactionId:
                transaction._id.toString(),

              purpose:
                "wallet_funding",
            },
          }),
        }
      );

    const data =
      await paystackResponse.json();

    console.log(
      "PAYSTACK INITIALIZE RESPONSE:",
      data
    );

    if (
      !paystackResponse.ok ||
      !data.status ||
      !data.data?.access_code
    ) {
      /*
       * Paystack initialization failed,
       * remove the unused pending transaction.
       */
      await Transaction.findByIdAndDelete(
        transaction._id
      );

      return res.status(400).json({
        message:
          data.message ||
          "Unable to initialize Paystack payment",
      });
    }

    return res.json({
      message:
        "Funding initialized successfully",

      accessCode:
        data.data.access_code,

      reference:
        data.data.reference,
    });
  } catch (error) {
    console.error(
      "INITIALIZE FUNDING ERROR:",
      error
    );

    return res.status(500).json({
      message:
        error.message ||
        "Unable to initialize wallet funding",
    });
  }
}

/*
 * ==========================================
 * VERIFY FUNDING
 * POST /api/wallet/verify
 * ==========================================
 */
export async function verifyFunding(
  req,
  res
) {
  try {
    if (!PAYSTACK_SECRET_KEY) {
      return res.status(500).json({
        message:
          "Paystack is not configured on the server",
      });
    }

    const { reference } = req.body;

    if (!reference) {
      return res.status(400).json({
        message:
          "Transaction reference is required",
      });
    }

    /*
     * Find our local transaction.
     */
    const transaction =
      await Transaction.findOne({
        reference,
      });

    if (!transaction) {
      return res.status(404).json({
        message:
          "Funding transaction not found",
      });
    }

    /*
     * Make sure this transaction belongs
     * to the logged-in user.
     */
    if (
      transaction.user.toString() !==
      req.userId.toString()
    ) {
      return res.status(403).json({
        message:
          "You are not allowed to verify this transaction",
      });
    }

    /*
     * Already processed?
     */
    if (
      transaction.status ===
      "successful"
    ) {
      const user =
        await User.findById(req.userId)
          .select("walletBalance");

      return res.json({
        status: "success",

        message:
          "Payment was already processed",

        reference,

        balance:
          user?.walletBalance || 0,

        alreadyProcessed: true,
      });
    }

    /*
     * Ask Paystack for the official
     * transaction status.
     */
    const paystackResponse =
      await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(
          reference
        )}`,
        {
          method: "GET",
          headers: {
            Authorization:
              `Bearer ${PAYSTACK_SECRET_KEY}`,
            "Content-Type":
              "application/json",
          },
        }
      );

    const data =
      await paystackResponse.json();

    console.log(
      "PAYSTACK VERIFY RESPONSE:",
      data
    );

    if (
      !paystackResponse.ok ||
      !data.status ||
      !data.data
    ) {
      return res.status(400).json({
        message:
          data.message ||
          "Unable to verify Paystack transaction",
      });
    }

    const payment = data.data;

    /*
     * Failed / abandoned payment.
     */
    if (
      payment.status === "abandoned" ||
      payment.status === "failed"
    ) {
      transaction.status = "failed";

      transaction.metadata = {
        ...(transaction.metadata || {}),

        paystackStatus:
          payment.status,

        gatewayResponse:
          payment.gateway_response ||
          null,

        failureMessage:
          payment.message ||
          null,
      };

      await transaction.save();

      return res.json({
        status: "failed",

        message:
          payment.gateway_response ||
          payment.message ||
          "Payment was not completed.",

        reference,
      });
    }

    /*
     * Still processing.
     */
    if (
      payment.status === "pending" ||
      payment.status === "processing" ||
      payment.status === "ongoing"
    ) {
      return res.json({
        status: payment.status,

        message:
          "Payment is still being processed.",

        reference,
      });
    }

    /*
     * Only success should reach the
     * wallet-crediting logic.
     */
    if (
      payment.status !== "success"
    ) {
      return res.json({
        status: payment.status,

        message:
          "Payment has not been completed.",

        reference,
      });
    }

    /*
     * Paystack amount is in kobo.
     */
    const paidAmount =
      Number(payment.amount) / 100;

    /*
     * Verify amount.
     */
    if (
      Number(transaction.amount) !==
      paidAmount
    ) {
      transaction.status = "failed";

      transaction.metadata = {
        ...(transaction.metadata || {}),

        failureMessage:
          "Payment amount mismatch",
      };

      await transaction.save();

      return res.status(400).json({
        message:
          "Payment amount does not match funding amount",
      });
    }

    /*
     * Verify currency.
     */
    if (
      payment.currency &&
      payment.currency !== "NGN"
    ) {
      transaction.status = "failed";

      transaction.metadata = {
        ...(transaction.metadata || {}),

        failureMessage:
          "Invalid payment currency",
      };

      await transaction.save();

      return res.status(400).json({
        message:
          "Payment currency is invalid",
      });
    }

    /*
     * Credit the user's wallet.
     *
     * fulfillFunding() is idempotent, so it is safe
     * if both verification and the Paystack webhook
     * process the same payment.
     */
    const result =
      await fulfillFunding(
        reference,
        paidAmount
      );

    return res.json({
      status: "success",

      message:
        result.alreadyProcessed
          ? "Payment was already processed"
          : "Payment verified and wallet funded",

      reference,

      balance:
        result.balance,

      alreadyProcessed:
        result.alreadyProcessed,
    });
  } catch (error) {
    console.error(
      "VERIFY FUNDING ERROR:",
      error
    );

    return res.status(500).json({
      message:
        error.message ||
        "Unable to verify funding",
    });
  }
}