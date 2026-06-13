export interface Order {
  id: string;
  orderNo: string;
  productId: string;
  productName: string;
  partnerId: string;
  partnerName: string;
  amount: number;
  refundAmount: number;
  status: 'completed' | 'refunded' | 'pending' | 'disputed';
  orderDate: string;
  payDate: string;
  buyerName: string;
  disputeReason?: string;
  adjustmentAmount?: number;
  adjustmentReason?: string;
}

export interface DistributionRule {
  id: string;
  name: string;
  type: 'fixed' | 'tiered';
  productId?: string;
  productName?: string;
  partnerId?: string;
  partnerName?: string;
  platformFeeRate: number;
  fixedRate?: number;
  tiers?: TierRule[];
  status: 'active' | 'inactive' | 'historical';
  createTime: string;
  effectiveTime?: string;
  expireTime?: string;
  version?: string;
}

export interface TierRule {
  minAmount: number;
  maxAmount?: number;
  rate: number;
}

export interface DistributionResult {
  orderId: string;
  orderNo: string;
  productName: string;
  partnerName: string;
  totalAmount: number;
  refundAmount: number;
  netAmount: number;
  platformFee: number;
  partnerShare: number;
  platformShare: number;
  ruleId: string;
  ruleName: string;
  isAbnormal: boolean;
  abnormalReason?: string;
}

export interface SettlementBatch {
  id: string;
  batchNo: string;
  period: string;
  status: 'draft' | 'confirmed' | 'settled';
  totalAmount: number;
  totalPlatformFee: number;
  totalPartnerShare: number;
  orderCount: number;
  createTime: string;
  confirmTime?: string;
  settleTime?: string;
  creator: string;
}

export interface PaymentDetail {
  id: string;
  batchId: string;
  partnerId: string;
  partnerName: string;
  bankAccount: string;
  bankName: string;
  amount: number;
  status: 'pending' | 'paid';
  payTime?: string;
}

export interface Partner {
  id: string;
  name: string;
  type: string;
  contact: string;
  bankAccount: string;
  bankName: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  partnerId: string;
  partnerName: string;
  price: number;
}
