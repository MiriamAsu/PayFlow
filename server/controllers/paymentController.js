
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import mongoose from "mongoose";
import crypto from "crypto";

const networks = [
  "MTN",
  "Airtel",
  "Glo",
  "9mobile",
];

const billProviders = {
  electricity: [
    "Ikeja Electric",
    "Eko Electric",
    "Abuja Electric",
    "Kano Electric",
    "Ibadan Electric",
  ],
  tv: [
    "DSTV",
    "GOtv",
    "Startimes",
  ],
};

/*
 * Shared validation and wallet debit logic.
 * Demo only: no real provider is contacted.
 */
async function createDemoPayment({
  userId,
  amount,
  description,
  metadata,
}) {
  const value = Number(amount);

  if (
    !Number.isFinite(value) ||
    value <= 0 ||
    !Number.isSafeInteger(value)
  ) {
    const error = new Error(
      "Enter a valid whole-number amount in naira"
    );
    error.status = 400;
    throw error;
  }

  const session =
    await mongoose.startSession();

  try {
    let transaction;

    await session.withTransaction(
      async () => {
        const user =
          await User.findOneAndUpdate(
            {
              _id: userId,
              walletBalance: {
                $gte: value,
              },
            },
            {
              $inc: {
                walletBalance: -value,
              },
            },
            {
              returnDocument: "after",
              session,
            }
          );

        if (!user) {
          const exists = await User.exists({
            _id: userId,
          }).session(session);

          const error = new Error(
            exists
              ? "Insufficient wallet balance"
              : "User account not found"
          );

          error.status = exists ? 400 : 404;
          throw error;
        }

        const [created] =
          await Transaction.create(
            [
              {
                user: userId,
                type: "payment",
                direction: "debit",
                amount: value,
                description,
                reference:
                  `demo_${crypto.randomUUID()}`,
                status: "successful",
                metadata: {
                  ...metadata,
                  demo: true,
                },
              },
            ],
            { session }
          );

        transaction = created;
      }
    );

    return {
      balance: await User.findById(userId)
        .select("walletBalance")
        .then((user) => user?.walletBalance),
      transaction,
    };
  } finally {
    await session.endSession();
  }
}

/*
 * POST /api/payments/airtime
 */
export async function buyAirtime(req, res) {
  try {
    const { network, phone, amount } =
      req.body || {};

    const normalizedNetwork =
      String(network || "").trim();

    const normalizedPhone =
      String(phone || "").trim();

    if (!networks.includes(normalizedNetwork)) {
      return res.status(400).json({
        message: "Select a valid network",
      });
    }

    if (!/^\+?\d{10,14}$/.test(normalizedPhone)) {
      return res.status(400).json({
        message: "Enter a valid phone number",
      });
    }

    const result = await createDemoPayment({
      userId: req.userId,
      amount,
      description:
        `Demo airtime - ${normalizedNetwork}`,
      metadata: {
        category: "airtime",
        network: normalizedNetwork,
        phone: normalizedPhone,
      },
    });

    return res.status(201).json({
      message:
        "Demo airtime payment successful",
      ...result,
    });
  } catch (error) {
    console.error(
      "AIRTIME PAYMENT ERROR:",
      error
    );

    return res.status(error.status || 500).json({
      message:
        error.status
          ? error.message
          : "Unable to process airtime payment",
    });
  }
}

/*
 * POST /api/payments/bills
 */
export async function payBill(req, res) {
  try {
    const {
      category,
      provider,
      customerNumber,
      amount,
    } = req.body || {};

    const normalizedCategory =
      String(category || "").trim();

    const normalizedProvider =
      String(provider || "").trim();

    const normalizedCustomer =
      String(customerNumber || "").trim();

    if (
      !Object.hasOwn(
        billProviders,
        normalizedCategory
      )
    ) {
      return res.status(400).json({
        message:
          "Select electricity or TV",
      });
    }

    if (
      !billProviders[
        normalizedCategory
      ].includes(normalizedProvider)
    ) {
      return res.status(400).json({
        message:
          "Select a valid bill provider",
      });
    }

    if (
      !/^[a-zA-Z0-9-]{5,30}$/.test(
        normalizedCustomer
      )
    ) {
      return res.status(400).json({
        message:
          "Enter a valid customer or decoder number",
      });
    }

    const result = await createDemoPayment({
      userId: req.userId,
      amount,
      description:
        `Demo ${normalizedCategory} bill - ${normalizedProvider}`,
      metadata: {
        category: normalizedCategory,
        provider: normalizedProvider,
        customerNumber: normalizedCustomer,
      },
    });

    return res.status(201).json({
      message:
        "Demo bill payment successful",
      ...result,
    });
  } catch (error) {
    console.error(
      "BILL PAYMENT ERROR:",
      error
    );

    return res.status(error.status || 500).json({
      message:
        error.status
          ? error.message
          : "Unable to process bill payment",
    });
  }
}
