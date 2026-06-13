import { Order, DistributionRule, Product, Partner, SettlementBatch, PaymentDetail } from '../types';

export const mockProducts: Product[] = [
  { id: 'P001', name: '企业信用数据服务', category: '信用数据', partnerId: 'PA001', partnerName: '征信科技有限公司', price: 999 },
  { id: 'P002', name: '消费者画像数据集', category: '用户画像', partnerId: 'PA002', partnerName: '数智洞察科技', price: 2999 },
  { id: 'P003', name: '地理位置POI数据', category: '地理数据', partnerId: 'PA003', partnerName: '地信数据服务', price: 1599 },
  { id: 'P004', name: '金融风控数据模型', category: '风控模型', partnerId: 'PA001', partnerName: '征信科技有限公司', price: 4999 },
  { id: 'P005', name: '市场行情分析报告', category: '数据分析', partnerId: 'PA004', partnerName: '智研咨询集团', price: 3999 },
];

export const mockPartners: Partner[] = [
  { id: 'PA001', name: '征信科技有限公司', type: '数据供应商', contact: '张经理', bankAccount: '6222 **** **** 1234', bankName: '中国工商银行' },
  { id: 'PA002', name: '数智洞察科技', type: '数据供应商', contact: '李总监', bankAccount: '6222 **** **** 5678', bankName: '中国建设银行' },
  { id: 'PA003', name: '地信数据服务', type: '数据供应商', contact: '王经理', bankAccount: '6222 **** **** 9012', bankName: '招商银行' },
  { id: 'PA004', name: '智研咨询集团', type: '数据服务商', contact: '陈老师', bankAccount: '6222 **** **** 3456', bankName: '中国银行' },
];

const orderStatuses: Order['status'][] = ['completed', 'completed', 'completed', 'completed', 'refunded', 'pending', 'disputed'];

export const generateMockOrders = (count: number = 50): Order[] => {
  const orders: Order[] = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const productIndex = Math.floor(Math.random() * mockProducts.length);
    const product = mockProducts[productIndex];
    const date = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const status = orderStatuses[Math.floor(Math.random() * orderStatuses.length)];
    const amount = product.price * (0.8 + Math.random() * 0.6);
    const refundAmount = status === 'refunded' ? amount * (0.5 + Math.random() * 0.5) : 0;
    
    orders.push({
      id: `ORD${String(i + 1).padStart(6, '0')}`,
      orderNo: `DD${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}${String(i + 1).padStart(4, '0')}`,
      productId: product.id,
      productName: product.name,
      partnerId: product.partnerId,
      partnerName: product.partnerName,
      amount: Math.round(amount * 100) / 100,
      refundAmount: Math.round(refundAmount * 100) / 100,
      status,
      orderDate: date.toISOString().split('T')[0],
      payDate: new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      buyerName: `客户${String(i + 1).padStart(3, '0')}`,
      disputeReason: status === 'disputed' ? '订单金额与预期不符，待核实' : undefined,
    });
  }
  
  return orders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
};

export const mockRules: DistributionRule[] = [
  {
    id: 'R001',
    name: '征信科技-固定分成比例',
    type: 'fixed',
    partnerId: 'PA001',
    partnerName: '征信科技有限公司',
    platformFeeRate: 15,
    fixedRate: 85,
    status: 'active',
    createTime: '2024-01-15 10:30:00',
    effectiveTime: '2024-01-01',
    version: 'v2.0',
  },
  {
    id: 'R002',
    name: '数智洞察-阶梯分成',
    type: 'tiered',
    partnerId: 'PA002',
    partnerName: '数智洞察科技',
    platformFeeRate: 12,
    tiers: [
      { minAmount: 0, maxAmount: 10000, rate: 75 },
      { minAmount: 10000, maxAmount: 50000, rate: 80 },
      { minAmount: 50000, maxAmount: undefined, rate: 85 },
    ],
    status: 'active',
    createTime: '2024-02-20 14:00:00',
    effectiveTime: '2024-03-01',
    version: 'v1.2',
  },
  {
    id: 'R003',
    name: '地信数据-固定比例',
    type: 'fixed',
    partnerId: 'PA003',
    partnerName: '地信数据服务',
    platformFeeRate: 18,
    fixedRate: 82,
    status: 'active',
    createTime: '2024-03-10 09:15:00',
    effectiveTime: '2024-04-01',
    version: 'v1.0',
  },
  {
    id: 'R004',
    name: '智研咨询-阶梯分成',
    type: 'tiered',
    partnerId: 'PA004',
    partnerName: '智研咨询集团',
    platformFeeRate: 10,
    tiers: [
      { minAmount: 0, maxAmount: 20000, rate: 80 },
      { minAmount: 20000, maxAmount: 100000, rate: 85 },
      { minAmount: 100000, maxAmount: undefined, rate: 90 },
    ],
    status: 'active',
    createTime: '2024-01-05 16:45:00',
    effectiveTime: '2024-01-15',
    version: 'v3.1',
  },
  {
    id: 'R005',
    name: '征信科技-历史版本v1',
    type: 'fixed',
    partnerId: 'PA001',
    partnerName: '征信科技有限公司',
    platformFeeRate: 20,
    fixedRate: 80,
    status: 'historical',
    createTime: '2023-06-01 10:00:00',
    effectiveTime: '2023-06-01',
    expireTime: '2023-12-31',
    version: 'v1.0',
  },
  {
    id: 'R006',
    name: '数智洞察-历史版本v1',
    type: 'fixed',
    partnerId: 'PA002',
    partnerName: '数智洞察科技',
    platformFeeRate: 15,
    fixedRate: 85,
    status: 'historical',
    createTime: '2023-09-15 14:00:00',
    effectiveTime: '2023-10-01',
    expireTime: '2024-02-28',
    version: 'v1.0',
  },
];

export const mockSettlementBatches: SettlementBatch[] = [
  {
    id: 'B001',
    batchNo: 'JS202406001',
    period: '2024年5月',
    status: 'settled',
    totalAmount: 1256800.00,
    totalPlatformFee: 188520.00,
    totalPartnerShare: 1068280.00,
    orderCount: 356,
    createTime: '2024-06-01 10:00:00',
    confirmTime: '2024-06-03 15:30:00',
    settleTime: '2024-06-05 09:00:00',
    creator: '财务小王',
  },
  {
    id: 'B002',
    batchNo: 'JS202405001',
    period: '2024年4月',
    status: 'settled',
    totalAmount: 987650.00,
    totalPlatformFee: 148147.50,
    totalPartnerShare: 839502.50,
    orderCount: 289,
    createTime: '2024-05-02 10:00:00',
    confirmTime: '2024-05-05 14:20:00',
    settleTime: '2024-05-08 09:30:00',
    creator: '财务小王',
  },
  {
    id: 'B003',
    batchNo: 'JS202404001',
    period: '2024年3月',
    status: 'confirmed',
    totalAmount: 1120000.00,
    totalPlatformFee: 168000.00,
    totalPartnerShare: 952000.00,
    orderCount: 312,
    createTime: '2024-04-02 11:00:00',
    confirmTime: '2024-04-05 16:00:00',
    creator: '财务小王',
  },
];

export const mockPaymentDetails: PaymentDetail[] = [
  { id: 'PM001', batchId: 'B001', partnerId: 'PA001', partnerName: '征信科技有限公司', bankAccount: '6222 **** **** 1234', bankName: '中国工商银行', amount: 356000.00, status: 'paid', payTime: '2024-06-05 10:00:00' },
  { id: 'PM002', batchId: 'B001', partnerId: 'PA002', partnerName: '数智洞察科技', bankAccount: '6222 **** **** 5678', bankName: '中国建设银行', amount: 289000.00, status: 'paid', payTime: '2024-06-05 10:15:00' },
  { id: 'PM003', batchId: 'B001', partnerId: 'PA003', partnerName: '地信数据服务', bankAccount: '6222 **** **** 9012', bankName: '招商银行', amount: 212000.00, status: 'paid', payTime: '2024-06-05 10:30:00' },
  { id: 'PM004', batchId: 'B001', partnerId: 'PA004', partnerName: '智研咨询集团', bankAccount: '6222 **** **** 3456', bankName: '中国银行', amount: 211280.00, status: 'paid', payTime: '2024-06-05 10:45:00' },
];
