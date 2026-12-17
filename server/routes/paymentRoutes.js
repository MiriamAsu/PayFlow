
import express from "express";

import {
  buyAirtime,
  payBill,
} from "../controllers/paymentController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/airtime",
  protect,
  buyAirtime
);

router.post(
  "/bills",
  protect,
  payBill
);

export default router;
