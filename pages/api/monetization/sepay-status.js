export default function handler(req, res) {
  return res.status(410).json({
    success: false,
    code: "ONLINE_PAYMENT_DISABLED",
    error: "SePay status polling is disabled under Non-E-Commerce mode.",
  });
}
