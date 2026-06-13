export function formatPrice(priceInCents: number) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
  }).format(priceInCents / 100);
}
