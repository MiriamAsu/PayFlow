import express from "express";

import {
  searchRecipient,
  sendMoney,
} from "../controllers/transferController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/recipient",
  protect,
  searchRecipient
);

router.post(
  "/",
  protect,
  sendMoney
);

export default router;