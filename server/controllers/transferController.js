import User from "../models/User.js";

import {
  transferMoney,
} from "../services/transferService.js";

/*
 * Search for a PayFlow recipient.
 *
 * GET /api/transfers/recipient?q=email-or-phone
 */
export async function searchRecipient(
  req,
  res
) {
  try {
    const query = String(
      req.query.q || ""
    ).trim();

    if (!query) {
      return res.status(400).json({
        message:
          "Enter an email or phone number",
      });
    }

    /*
     * Search by email or phone.
     */
    const recipient =
      await User.findOne({
        $or: [
          {
            email:
              query.toLowerCase(),
          },
          {
            phone: query,
          },
        ],
      }).select(
        "_id name email phone"
      );

    if (!recipient) {
      return res.status(404).json({
        message:
          "No PayFlow user found with that email or phone number",
      });
    }

    /*
     * Don't allow a user to find themselves
     * as a transfer recipient.
     */
    if (
      recipient._id.toString() ===
      req.userId.toString()
    ) {
      return res.status(400).json({
        message:
          "You cannot send money to yourself",
      });
    }

    return res.json({
      recipient: {
        id: recipient._id,
        name: recipient.name,
        email: recipient.email,
        phone: recipient.phone,
      },
    });
  } catch (error) {
    console.error(
      "SEARCH RECIPIENT ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to search for recipient",
    });
  }
}

/*
 * Send money.
 *
 * POST /api/transfers
 */
export async function sendMoney(
  req,
  res
) {
  try {
    const {
  recipientId,
  amount,
  note,
  idempotencyKey,
} = req.body || {};

    if (!recipientId) {
      return res.status(400).json({
        message:
          "Recipient is required",
      });
    }
    const transferAmount = Number(amount);

if (
  !Number.isFinite(transferAmount) ||
  transferAmount <= 0
) {
  return res.status(400).json({
    message:
      "Enter a valid transfer amount",
  });
}

    const result =
      await transferMoney({
        senderId:
          req.userId,

        recipientId,

        amount: transferAmount,

        note:
          note?.trim() || "",
          idempotencyKey,
      });

   return res.status(200).json({
     message: result.alreadyProcessed
    ? "This transfer was already processed"
    : "Money sent successfully",

     transfer: result,
   });
   
  } catch (error) {
    console.error(
      "SEND MONEY ERROR:",
      error
    );

    /*
     * User-friendly errors.
     */
    if (
      error.message ===
        "Insufficient wallet balance" ||
      error.message ===
        "You cannot send money to yourself" ||
      error.message ===
        "Sender account not found" ||
      error.message ===
        "Recipient account not found" ||
      error.message ===
        "Enter a valid transfer amount"
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message:
        "Unable to complete transfer",
    });
  }
}