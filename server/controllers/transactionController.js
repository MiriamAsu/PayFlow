import Transaction from "../models/Transaction.js";

export async function getTransactions(
  req,
  res
) {
  try {
    const transactions =
      await Transaction.find({
        user: req.userId,
      })
        .sort({
          createdAt: -1,
        })
        .limit(50);

    return res.json({
      transactions,
    });
  } catch (error) {
    console.error(
      "GET TRANSACTIONS ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to retrieve transactions",
    });
  }
}