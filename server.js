const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.warn("Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env before testing checkout.");
}
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_REPLACE_ME",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "REPLACE_ME"
});

app.post("/api/create-order", async (req, res) => {
  try {
    const { items, customer } = req.body || {};
    if (!Array.isArray(items) || !items.length || !customer?.name || !customer?.email ||
        !/^[6-9]\d{9}$/.test(customer.phone || "") || !customer.address || !customer.size) {
      return res.status(400).json({ error: "Invalid order details" });
    }
    // IMPORTANT: server calculates price from its own catalogue; never trust prices sent by browser.
    const catalogue = {
      "Core Black Oversized": 699,
      "Off-White Essential": 549,
      "After Hours Grey": 749
    };
    let totalRupees = 0;
    for (const item of items) {
      if (!catalogue[item.name]) return res.status(400).json({ error: "Unknown product" });
      totalRupees += catalogue[item.name];
    }
    if (totalRupees < 1) return res.status(400).json({ error: "Invalid amount" });
    const order = await razorpay.orders.create({
      amount: totalRupees * 100,
      currency: "INR",
      receipt: "kf_" + Date.now(),
      notes: { customer_name: customer.name, customer_phone: customer.phone, size: customer.size }
    });
    res.json({ keyId: process.env.RAZORPAY_KEY_ID, orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (e) {
    console.error("create-order:", e.message);
    res.status(500).json({ error: "Unable to create payment order" });
  }
});

app.post("/api/verify-payment", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ ok: false, error: "Missing payment fields" });
    }
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id).digest("hex");
    const a = Buffer.from(expected), b = Buffer.from(razorpay_signature);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(400).json({ ok: false, error: "Signature mismatch" });
    }
    // TODO before launch: save verified order/customer/items to a database and trigger POD fulfilment.
    res.json({ ok: true, orderId: razorpay_order_id });
  } catch (e) {
    console.error("verify-payment:", e.message);
    res.status(500).json({ ok: false, error: "Verification failed" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`KoolzFits running at http://localhost:${port}`));
