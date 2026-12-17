import express from "express";

import {
  getWallet,
  initializeFunding,
  verifyFunding,
} from "../controllers/walletController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/*
 * GET /api/wallet
 * Get the logged-in user's wallet balance
 */
router.get(
  "/",
  protect,
  getWallet
);

/*
 * POST /api/wallet/fund
 * Initialize a Paystack wallet funding transaction
 */
router.post(
  "/fund",
  protect,
  initializeFunding
);

/*
 * POST /api/wallet/verify
 * Verify a Paystack transaction
 */
router.post(
  "/verify",
  protect,
  verifyFunding
);

export default router;