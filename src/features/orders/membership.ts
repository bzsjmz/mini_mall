export const MEMBERSHIP_LEVELS = {
  STANDARD: { label: "普通用户", threshold: 0, discountRate: 10000 },
  XINYUE_1: { label: "心悦一级", threshold: 800_000, discountRate: 9800 },
  XINYUE_2: { label: "心悦二级", threshold: 8_000_000, discountRate: 9500 },
  XINYUE_3: { label: "心悦三级", threshold: 80_000_000, discountRate: 9200 },
} as const;

export type MembershipLevel = keyof typeof MEMBERSHIP_LEVELS;

export function getMembershipLevel(spend: number): MembershipLevel {
  if (spend >= MEMBERSHIP_LEVELS.XINYUE_3.threshold) return "XINYUE_3";
  if (spend >= MEMBERSHIP_LEVELS.XINYUE_2.threshold) return "XINYUE_2";
  if (spend >= MEMBERSHIP_LEVELS.XINYUE_1.threshold) return "XINYUE_1";
  return "STANDARD";
}

export function getDiscountRate(level: string) {
  return MEMBERSHIP_LEVELS[level as MembershipLevel]?.discountRate ?? 10000;
}

export function membershipLabel(level: string) {
  return MEMBERSHIP_LEVELS[level as MembershipLevel]?.label ?? MEMBERSHIP_LEVELS.STANDARD.label;
}

export function calculateDiscountedTotal(subtotal: number, level: string) {
  const discountRate = getDiscountRate(level);
  const total = Math.floor((subtotal * discountRate) / 10000);
  return { subtotal, discountRate, discountAmount: subtotal - total, total };
}
