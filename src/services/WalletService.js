import api from "./api";

/*
 * Get wallet
 */
export async function getWallet() {
  const response = await api.get("/wallet");

  return response.data;
}

/*
 * Get transaction history
 */
export async function getTransactions() {
  const response = await api.get(
    "/transactions"
  );

  return response.data;
}

/*
 * Initialize wallet funding
 */
export async function initializeFunding(
  amount
) {
  const response = await api.post(
    "/wallet/fund",
    {
      amount,
    }
  );

  return response.data;
}

/*
 * Verify wallet funding
 */
export async function verifyFunding(
  reference
) {
  const response = await api.post(
    "/wallet/verify",
    {
      reference,
    }
  );

  return response.data;
}

/*
 * Find PayFlow recipient
 */
export async function findRecipient(
  query
) {
  const response = await api.get(
    `/transfers/recipient?q=${encodeURIComponent(
      query
    )}`
  );

  return response.data;
}

/*
 * Send money
 */
export async function sendMoney({
  recipientId,
  amount,
  note = "",
  idempotencyKey,
}) {
  console.log("WALLET SERVICE PAYLOAD:", {
  recipientId,
  amount,
  note,
  idempotencyKey,
});
  const response = await api.post(
    "/transfers",
    {
      recipientId,
      amount: Number(amount),
      note,
      idempotencyKey,
    }
  );

  return response.data;
}

/*
 * Make a demo airtime payment
 */
export async function buyAirtime({
  network,
  phone,
  amount,
}) {
  const response = await api.post(
    "/payments/airtime",
    {
      network,
      phone,
      amount: Number(amount),
    }
  );

  return response.data;
}

/*
 * Make a demo bill payment
 */
export async function payBill({
  category,
  provider,
  customerNumber,
  amount,
}) {
  const response = await api.post(
    "/payments/bills",
    {
      category,
      provider,
      customerNumber,
      amount: Number(amount),
    }
  );

  return response.data;
}
