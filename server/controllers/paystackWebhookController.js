import crypto from "crypto";

import Transaction from "../models/Transaction.js";
import {
  fulfillFunding,
} from "../services/walletService.js";

export async function paystackWebhook(req, res) {
  const signature =
    req.headers["x-paystack-signature"];

  const secret =
    process.env.PAYSTACK_SECRET_KEY;

  /*
   * Paystack requires the webhook signature to be
   * generated from the raw request body.
   */
  if (!signature || !secret) {
    return res
      .status(401)
      .send("Unauthorized");
  }

  const rawBody = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(
      JSON.stringify(req.body)
    );

  const hash = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");

  const supplied = Buffer.from(
    signature,
    "utf8"
  );

  const expected = Buffer.from(
    hash,
    "utf8"
  );

  /*
   * Safely compare signatures.
   */
  if (
    supplied.length !== expected.length ||
    !crypto.timingSafeEqual(
      supplied,
      expected
    )
  ) {
    return res
      .status(401)
      .send("Invalid signature");
  }

  let event;

  try {
    event = JSON.parse(
      rawBody.toString("utf8")
    );
  } catch (error) {
    console.error(
      "WEBHOOK JSON ERROR:",
      error
    );

    return res
      .status(400)
      .send("Invalid JSON");
  }


  try {
    /*
     * We only care about successful charges.
     */
    if (
      event.event !==
      "charge.success"
    ) {
      return;
    }

    const payment = event.data;

    if (
      !payment ||
      payment.status !== "success"
    ) {
      return;
    }

    const reference =
      payment.reference;

    const amount =
      Number(payment.amount) / 100;

    if (!reference || !amount) {
      console.error(
        "Invalid Paystack payment data"
      );

      return;
    }

    console.log(
      "PAYSTACK SUCCESS:",
      {
        reference,
        amount,
      }
    );

    /*
     * Find the pending transaction that OUR
     * wallet controller created before opening
     * Paystack.
     */
    const transaction =
      await Transaction.findOne({
        reference,
      });

    if (!transaction) {
      console.error(
        "Webhook transaction not found:",
        reference
      );

      return;
    }

    /*
     * Idempotency:
     * Never credit the same payment twice.
     */
    if (
      transaction.status ===
      "successful"
    ) {
      console.log(
        "Transaction already processed:",
        reference
      );

      return;
    }
    if (
      transaction.type !== "funding" ||
      transaction.direction !== "credit"
    ) {
      console.error(
        "Invalid wallet funding transaction:",
        reference
      );

      return res.sendStatus(400);
    }

    if (
      payment.currency !== "NGN"
    ) {
      console.error(
        "Invalid payment currency:",
        payment.currency
      );

      return res.sendStatus(400);
    }
    /*
     * Verify the amount.
     */
    if (
      Number(transaction.amount) !==
      amount
    ) {
      console.error(
        "Webhook amount mismatch:",
        {
          reference,
          expected:
            transaction.amount,
          received: amount,
        }
      );

      return;
    }

    /*
     * THIS is where the wallet gets credited.
     */
    const result =
      await fulfillFunding(
        reference,
        amount
      );

    console.log(
      "WALLET FUNDING COMPLETED:",
      {
        reference,
        balance: result.balance,
        alreadyProcessed:
          result.alreadyProcessed,
      }
    );
    return res.sendStatus(200);
  } catch (error) {
    console.error(
      "PAYSTACK WEBHOOK ERROR:",
      error
    );

    return res.sendStatus(500);
  }
}