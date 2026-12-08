export default function handler(req, res) {
  return res.status(410).json({
    success: false,
    code: "ONLINE_PAYMENT_DISABLED",
    error: "Cổng thanh toán trực tuyến đã tắt. Vui lòng nhập VIP Key hoặc liên hệ Zalo Admin để mở khóa VIP.",
  });
}
