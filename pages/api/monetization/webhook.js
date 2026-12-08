export default function handler(req, res) {
  return res.status(410).json({
    success: false,
    code: "ONLINE_PAYMENT_DISABLED",
    error: "Payment webhook is disabled under Non-E-Commerce mode.",
  });
}
