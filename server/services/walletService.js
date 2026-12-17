import mongoose from "mongoose";

import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

export async function fulfillFunding(
  reference,
  expectedAmount
) {
  const session =
    await mongoose.startSession();

  try {
    let result;

    await session.withTransaction(
      async () => {
        const transaction =
          await Transaction.findOne({
            reference,
          }).session(session);

        if (!transaction) {
          throw new Error(
            "Funding transaction not found"
          );
        }
        if (
          transaction.type !== "funding" ||
          transaction.direction !== "credit"
        ) {
          throw new Error(
            "Invalid funding transaction"
          );
        }
        // Idempotency:
        // Never credit the same transaction twice.
        if (
          transaction.status ===
          "successful"
        ) {
          if (transaction.status !== "pending") {
            throw new Error(
              "Funding transaction is not pending"
            );
          }
          const existingUser =
            await User.findById(
              transaction.user
            ).session(session);

          result = {
            balance:
              existingUser?.walletBalance ||
              0,
            alreadyProcessed: true,
          };

          return;
        }

        if (
          transaction.amount !==
          expectedAmount
        ) {
          throw new Error(
            "Funding amount mismatch"
          );
        }

        const user =
          await User.findById(
            transaction.user
          ).session(session);

        if (!user) {
          throw new Error(
            "Wallet owner not found"
          );
        }

        user.walletBalance +=
          transaction.amount;

        transaction.status =
          "successful";

        await user.save({ session });
        await transaction.save({
          session,
        });

        result = {
          balance:
            user.walletBalance,
          alreadyProcessed: false,
        };
      }
    );

    return result;
  } finally {
    await session.endSession();
  }
}