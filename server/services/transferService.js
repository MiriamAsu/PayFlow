import mongoose from "mongoose";

import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

/*
 * Send money from one PayFlow user to another.
 *
 * This operation is atomic:
 *
 * Sender debit
 *      +
 * Recipient credit
 *      +
 * Transaction records
 *
 * either ALL succeed or ALL are rolled back.
 */
export async function transferMoney({
  senderId,
  recipientId,
  amount,
  note = "",
  idempotencyKey,
}) {
  if (
  !idempotencyKey ||
  typeof idempotencyKey !== "string"
) {
  throw new Error(
    "Transfer request key is required"
  );
}

const session =
  await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(
      async () => {
        /*
         * --------------------------------------
         * Validate amount
         * --------------------------------------
         */
        const transferAmount = Number(
          amount
        );

        if (
          !Number.isFinite(
            transferAmount
          ) ||
          transferAmount <= 0
        ) {
          throw new Error(
            "Enter a valid transfer amount"
          );
        }

        /*
         * --------------------------------------
         * Prevent sending money to yourself
         * --------------------------------------
         */
        if (
          senderId.toString() ===
          recipientId.toString()
        ) {
          throw new Error(
            "You cannot send money to yourself"
          );
        }

        /*
         * --------------------------------------
         * Get sender
         * --------------------------------------
         */
        const sender =
          await User.findById(
            senderId
          ).session(session);

        if (!sender) {
          throw new Error(
            "Sender account not found"
          );
        }

        /*
         * --------------------------------------
         * Get recipient
         * --------------------------------------
         */
        const recipient =
          await User.findById(
            recipientId
          ).session(session);

        if (!recipient) {
          throw new Error(
            "Recipient account not found"
          );
        }

        /*
         * --------------------------------------
         * Check sender balance
         * --------------------------------------
         */
        /*
 * --------------------------------------
 * Check for an already processed transfer
 * --------------------------------------
 */
const existingTransfer =
  await Transaction.findOne({
    user: senderId,
    idempotencyKey,
  }).session(session);

if (existingTransfer) {
  result = {
    alreadyProcessed: true,
    amount: existingTransfer.amount,
    senderReference:
      existingTransfer.reference,
  };

  return;
}
        const senderBalance =
          Number(
            sender.walletBalance || 0
          );

        if (
          senderBalance <
          transferAmount
        ) {
          throw new Error(
            "Insufficient wallet balance"
          );
        }

        /*
         * --------------------------------------
         * Debit sender
         * --------------------------------------
         */
        sender.walletBalance =
          senderBalance -
          transferAmount;

        /*
         * --------------------------------------
         * Credit recipient
         * --------------------------------------
         */
        recipient.walletBalance =
          Number(
            recipient.walletBalance || 0
          ) + transferAmount;

        /*
         * --------------------------------------
         * Create unique references
         * for both transaction records.
         * --------------------------------------
         */
        const baseReference =
          `transfer_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2, 10)}`;

        const senderReference =
          `${baseReference}_debit`;

        const recipientReference =
          `${baseReference}_credit`;

        /*
         * --------------------------------------
         * Sender transaction
         * --------------------------------------
         */
        const senderTransaction =
          new Transaction({
            user: sender._id,

            type: "transfer",

            direction: "debit",

            amount:
              transferAmount,

            description:
              note ||
              `Transfer to ${recipient.name}`,

            reference:
             senderReference,

             idempotencyKey,

            status:
             "successful",

            sender:
              sender._id,

            recipient:
              recipient._id,

            metadata: {
              note,
              transferType:
                "internal",
              recipientEmail:
                recipient.email,
            },
          });

        /*
         * --------------------------------------
         * Recipient transaction
         * --------------------------------------
         */
        const recipientTransaction =
          new Transaction({
            user: recipient._id,

            type: "transfer",

            direction: "credit",

            amount:
              transferAmount,

            description:
              note ||
              `Transfer from ${sender.name}`,

            reference:
              recipientReference,

            status:
              "successful",

            sender:
              sender._id,

            recipient:
              recipient._id,

            metadata: {
              note,
              transferType:
                "internal",
              senderEmail:
                sender.email,
            },
          });

        /*
         * --------------------------------------
         * Save everything inside the same
         * MongoDB transaction.
         * --------------------------------------
         */
        await sender.save({
          session,
        });

        await recipient.save({
          session,
        });

        await senderTransaction.save({
          session,
        });

        await recipientTransaction.save({
          session,
        });

        /*
         * --------------------------------------
         * Return useful information to controller
         * --------------------------------------
         */
        result = {
          amount: transferAmount,

          senderBalance:
            sender.walletBalance,

          recipientBalance:
            recipient.walletBalance,

          sender: {
            id: sender._id,
            name: sender.name,
            email: sender.email,
          },

          recipient: {
            id: recipient._id,
            name: recipient.name,
            email: recipient.email,
          },

          senderReference,

          recipientReference,
        };
      }
    );

       return result;

  } catch (error) {

    // Handle simultaneous duplicate transfer requests
    if (error?.code === 11000) {

      const existingTransfer =
        await Transaction.findOne({
          user: senderId,
          idempotencyKey,
        });

      if (existingTransfer) {
        return {
          alreadyProcessed: true,
          amount: existingTransfer.amount,
          senderReference:
            existingTransfer.reference,
        };
      }
    }

    throw error;

  } finally {
    await session.endSession();
  }
}