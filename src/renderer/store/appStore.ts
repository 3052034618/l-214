import { create } from 'zustand';
import { Order, DistributionRule, DistributionResult, SettlementBatch, PaymentDetail, Product, Partner } from '../types';
import { generateMockOrders, mockRules, mockProducts, mockPartners, mockSettlementBatches, mockPaymentDetails } from '../mock';

interface AppState {
  orders: Order[];
  rules: DistributionRule[];
  products: Product[];
  partners: Partner[];
  distributionResults: DistributionResult[];
  settlementBatches: SettlementBatch[];
  paymentDetails: PaymentDetail[];
  
  selectedOrders: string[];
  filterConditions: {
    productId?: string;
    partnerId?: string;
    dateRange?: [string, string];
    status?: string;
  };
  
  setOrders: (orders: Order[]) => void;
  addOrders: (orders: Order[]) => void;
  setFilterConditions: (conditions: any) => void;
  setSelectedOrders: (ids: string[]) => void;
  
  addRule: (rule: DistributionRule) => void;
  updateRule: (rule: DistributionRule) => void;
  
  calculateDistribution: () => void;
  
  markDispute: (orderId: string, reason: string) => void;
  adjustOrder: (orderId: string, amount: number, reason: string) => void;
  
  createSettlementBatch: (batch: SettlementBatch) => void;
  confirmSettlementBatch: (batchId: string) => void;
  
  disputedOrders: Order[];
  adjustedOrders: Order[];
}

export const useAppStore = create<AppState>((set, get) => ({
  orders: generateMockOrders(80),
  rules: mockRules,
  products: mockProducts,
  partners: mockPartners,
  distributionResults: [],
  settlementBatches: mockSettlementBatches,
  paymentDetails: mockPaymentDetails,
  
  selectedOrders: [],
  filterConditions: {},
  
  disputedOrders: [],
  adjustedOrders: [],
  
  setOrders: (orders) => set({ orders }),
  
  addOrders: (newOrders) => set((state) => ({
    orders: [...newOrders, ...state.orders],
  })),
  
  setFilterConditions: (conditions) => set({ filterConditions: conditions }),
  
  setSelectedOrders: (ids) => set({ selectedOrders: ids }),
  
  addRule: (rule) => set((state) => ({
    rules: [...state.rules, rule],
  })),
  
  updateRule: (rule) => set((state) => ({
    rules: state.rules.map((r) => (r.id === rule.id ? rule : r)),
  })),
  
  calculateDistribution: () => {
    const { orders, rules, filterConditions } = get();
    
    let filteredOrders = orders.filter((o) => o.status !== 'refunded');
    
    if (filterConditions.productId) {
      filteredOrders = filteredOrders.filter((o) => o.productId === filterConditions.productId);
    }
    if (filterConditions.partnerId) {
      filteredOrders = filteredOrders.filter((o) => o.partnerId === filterConditions.partnerId);
    }
    if (filterConditions.dateRange) {
      const [start, end] = filterConditions.dateRange;
      filteredOrders = filteredOrders.filter(
        (o) => o.orderDate >= start && o.orderDate <= end
      );
    }
    
    const partnerCumulative: Record<string, number> = {};
    
    const results: DistributionResult[] = filteredOrders.map((order) => {
      const rule = rules.find(
        (r) => r.partnerId === order.partnerId && r.status === 'active'
      );
      
      const netAmount = order.amount - (order.refundAmount || 0);
      const platformFeeRate = rule?.platformFeeRate || 15;
      const platformFee = (netAmount * platformFeeRate) / 100;
      
      let partnerShare: number;
      let ruleName: string;
      
      if (rule?.type === 'tiered' && rule.tiers) {
        if (!partnerCumulative[order.partnerId]) {
          partnerCumulative[order.partnerId] = 0;
        }
        partnerCumulative[order.partnerId] += netAmount;
        const cumulative = partnerCumulative[order.partnerId];
        
        let tierRate = rule.tiers[0].rate;
        for (const tier of rule.tiers) {
          if (cumulative >= tier.minAmount && (tier.maxAmount === undefined || cumulative < tier.maxAmount)) {
            tierRate = tier.rate;
            break;
          }
        }
        partnerShare = (netAmount * tierRate) / 100;
        ruleName = `${rule.name} (阶梯: ${tierRate}%)`;
      } else {
        const rate = rule?.fixedRate || 80;
        partnerShare = (netAmount * rate) / 100;
        ruleName = rule?.name || '默认规则';
      }
      
      const isAbnormal = Math.abs(partnerShare - (netAmount - platformFee)) > netAmount * 0.1;
      const abnormalReason = isAbnormal ? '分成金额波动异常，请核实' : undefined;
      
      return {
        orderId: order.id,
        orderNo: order.orderNo,
        productName: order.productName,
        partnerName: order.partnerName,
        totalAmount: order.amount,
        refundAmount: order.refundAmount || 0,
        netAmount,
        platformFee,
        partnerShare,
        platformShare: netAmount - partnerShare,
        ruleId: rule?.id || '',
        ruleName,
        isAbnormal,
        abnormalReason,
      };
    });
    
    set({ distributionResults: results });
  },
  
  markDispute: (orderId: string, reason: string) => set((state) => ({
    orders: state.orders.map((o) =>
      o.id === orderId
        ? { ...o, status: 'disputed' as const, disputeReason: reason }
        : o
    ),
    disputedOrders: [
      ...state.disputedOrders.filter((o) => o.id !== orderId),
      ...state.orders.filter((o) => o.id === orderId).map((o) => ({
        ...o,
        status: 'disputed' as const,
        disputeReason: reason,
      })),
    ],
  })),
  
  adjustOrder: (orderId: string, amount: number, reason: string) => set((state) => ({
    orders: state.orders.map((o) =>
      o.id === orderId
        ? { ...o, adjustmentAmount: amount, adjustmentReason: reason }
        : o
    ),
  })),
  
  createSettlementBatch: (batch) => set((state) => ({
    settlementBatches: [batch, ...state.settlementBatches],
  })),
  
  confirmSettlementBatch: (batchId) => set((state) => ({
    settlementBatches: state.settlementBatches.map((b) =>
      b.id === batchId
        ? { ...b, status: 'confirmed' as const, confirmTime: new Date().toLocaleString() }
        : b
    ),
  })),
}));
