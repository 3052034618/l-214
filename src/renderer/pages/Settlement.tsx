import { useState, useMemo } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Modal,
  Space,
  message,
  Tabs,
  Statistic,
  Row,
  Col,
  Descriptions,
  List,
  Popconfirm,
} from 'antd';
import {
  FileTextOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  DownloadOutlined,
  PlusOutlined,
  BankOutlined,
  DollarOutlined,
  HistoryOutlined,
  PrinterOutlined,
} from '@ant-design/icons';
import { useAppStore } from '../store/appStore';
import type { SettlementBatch, PaymentDetail } from '../types';

const { TabPane } = Tabs;

export default function Settlement() {
  const { settlementBatches, paymentDetails, confirmSettlementBatch, partners } = useAppStore();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<SettlementBatch | null>(null);
  const [batchPayments, setBatchPayments] = useState<PaymentDetail[]>([]);
  const [activeTab, setActiveTab] = useState('all');

  const filteredBatches = useMemo(() => {
    if (activeTab === 'draft') {
      return settlementBatches.filter((b) => b.status === 'draft');
    } else if (activeTab === 'confirmed') {
      return settlementBatches.filter((b) => b.status === 'confirmed');
    } else if (activeTab === 'settled') {
      return settlementBatches.filter((b) => b.status === 'settled');
    }
    return settlementBatches;
  }, [settlementBatches, activeTab]);

  const stats = useMemo(() => {
    const totalSettled = settlementBatches
      .filter((b) => b.status === 'settled')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const pendingCount = settlementBatches.filter((b) => b.status === 'draft' || b.status === 'confirmed').length;
    const totalPartnerShare = settlementBatches
      .filter((b) => b.status === 'settled')
      .reduce((sum, b) => sum + b.totalPartnerShare, 0);
    const batchCount = settlementBatches.length;

    return { totalSettled, pendingCount, totalPartnerShare, batchCount };
  }, [settlementBatches]);

  const handleViewDetail = (batch: SettlementBatch) => {
    setSelectedBatch(batch);
    const payments = paymentDetails.filter((p) => p.batchId === batch.id);
    if (payments.length === 0) {
      const mockPayments: PaymentDetail[] = partners.map((p, i) => ({
        id: `PM${batch.id}_${i}`,
        batchId: batch.id,
        partnerId: p.id,
        partnerName: p.name,
        bankAccount: p.bankAccount,
        bankName: p.bankName,
        amount: Math.round((batch.totalPartnerShare / partners.length) * 100) / 100,
        status: batch.status === 'settled' ? 'paid' : 'pending',
        payTime: batch.settleTime,
      }));
      setBatchPayments(mockPayments);
    } else {
      setBatchPayments(payments);
    }
    setDetailVisible(true);
  };

  const handleConfirm = (batch: SettlementBatch) => {
    confirmSettlementBatch(batch.id);
    message.success('结算批次已确认');
  };

  const handleExportPayment = () => {
    const content = batchPayments.map(
      (p) => `${p.partnerName},${p.bankName},${p.bankAccount},${p.amount.toFixed(2)},${p.status === 'paid' ? '已付款' : '待付款'}`
    ).join('\n');
    const header = '合作方名称,开户银行,银行账号,付款金额,状态\n';
    const blob = new Blob([header + content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `付款明细_${selectedBatch?.batchNo || Date.now()}.csv`;
    link.click();
    message.success('付款明细已导出');
  };

  const handleCreateBatch = () => {
    message.info('请先在分成试算中完成计算，再生成结算批次');
  };

  const statusMap: Record<string, { color: string; text: string }> = {
    draft: { color: 'default', text: '草稿' },
    confirmed: { color: 'processing', text: '已确认' },
    settled: { color: 'success', text: '已结算' },
  };

  const columns = [
    {
      title: '批次号',
      dataIndex: 'batchNo',
      key: 'batchNo',
      width: 150,
    },
    {
      title: '结算周期',
      dataIndex: 'period',
      key: 'period',
      width: 120,
    },
    {
      title: '订单数',
      dataIndex: 'orderCount',
      key: 'orderCount',
      width: 100,
      align: 'right' as const,
    },
    {
      title: '交易总额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 140,
      align: 'right' as const,
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
    {
      title: '平台服务费',
      dataIndex: 'totalPlatformFee',
      key: 'totalPlatformFee',
      width: 140,
      align: 'right' as const,
      render: (val: number) => <span style={{ color: '#fa8c16' }}>¥{val.toFixed(2)}</span>,
    },
    {
      title: '合作方分成',
      dataIndex: 'totalPartnerShare',
      key: 'totalPartnerShare',
      width: 140,
      align: 'right' as const,
      render: (val: number) => <span style={{ color: '#52c41a' }}>¥{val.toFixed(2)}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (val: string) => {
        const s = statusMap[val] || { color: 'default', text: val };
        return <Tag color={s.color}>{s.text}</Tag>;
      },
    },
    {
      title: '创建人',
      dataIndex: 'creator',
      key: 'creator',
      width: 100,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 170,
    },
    {
      title: '操作',
      key: 'actions',
      width: 200,
      fixed: 'right' as const,
      render: (_: any, record: SettlementBatch) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
            查看
          </Button>
          {record.status === 'draft' && (
            <Popconfirm
              title="确认结算批次？"
              description="确认后将生成正式结算单，不可修改"
              onConfirm={() => handleConfirm(record)}
              okText="确认"
              cancelText="取消"
            >
              <Button type="link" size="small" icon={<CheckCircleOutlined />}>
                确认
              </Button>
            </Popconfirm>
          )}
          {record.status === 'settled' && (
            <Button type="link" size="small" icon={<PrinterOutlined />}>
              打印
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="结算批次"
              value={stats.batchCount}
              suffix="个"
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="累计结算金额"
              value={stats.totalSettled}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="累计合作方分成"
              value={stats.totalPartnerShare}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="待处理批次"
              value={stats.pendingCount}
              valueStyle={{ color: '#fa8c16' }}
              prefix={<HistoryOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card className="page-card" style={{ padding: 0 }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          tabBarExtraContent={{
            right: (
              <Space>
                <Button icon={<DownloadOutlined />}>导出结算单</Button>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateBatch}>
                  新建结算批次
                </Button>
              </Space>
            ),
          }}
        >
          <TabPane tab="全部" key="all" />
          <TabPane tab="草稿" key="draft" />
          <TabPane tab="已确认" key="confirmed" />
          <TabPane tab="已结算" key="settled" />
        </Tabs>

        <Table
          columns={columns}
          dataSource={filteredBatches}
          rowKey="id"
          scroll={{ x: 1300 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={`结算明细 - ${selectedBatch?.batchNo || ''}`}
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        width={800}
        footer={[
          <Button key="close" onClick={() => setDetailVisible(false)}>
            关闭
          </Button>,
          <Button key="export" icon={<DownloadOutlined />} onClick={handleExportPayment}>
            导出付款明细
          </Button>,
        ]}
      >
        {selectedBatch && (
          <div>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="结算周期">{selectedBatch.period}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusMap[selectedBatch.status]?.color}>
                  {statusMap[selectedBatch.status]?.text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="订单数量">{selectedBatch.orderCount} 笔</Descriptions.Item>
              <Descriptions.Item label="创建时间">{selectedBatch.createTime}</Descriptions.Item>
              <Descriptions.Item label="创建人">{selectedBatch.creator}</Descriptions.Item>
              <Descriptions.Item label="确认时间">{selectedBatch.confirmTime || '-'}</Descriptions.Item>
            </Descriptions>

            <Card size="small" style={{ marginBottom: 16 }}>
              <Row gutter={24}>
                <Col span={8}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>交易总额</div>
                    <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>
                      ¥{selectedBatch.totalAmount.toFixed(2)}
                    </div>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>平台服务费</div>
                    <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4, color: '#fa8c16' }}>
                      ¥{selectedBatch.totalPlatformFee.toFixed(2)}
                    </div>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>合作方分成</div>
                    <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4, color: '#52c41a' }}>
                      ¥{selectedBatch.totalPartnerShare.toFixed(2)}
                    </div>
                  </div>
                </Col>
              </Row>
            </Card>

            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>
              <BankOutlined style={{ marginRight: 8 }} />
              付款明细
            </div>

            <List
              dataSource={batchPayments}
              renderItem={(item) => (
                <List.Item key={item.id}>
                  <List.Item.Meta
                    title={
                      <Space>
                        <span>{item.partnerName}</span>
                        <Tag color={item.status === 'paid' ? 'success' : 'default'}>
                          {item.status === 'paid' ? '已付款' : '待付款'}
                        </Tag>
                      </Space>
                    }
                    description={
                      <div>
                        <p style={{ margin: 0 }}>
                          <BankOutlined style={{ marginRight: 6 }} />
                          {item.bankName} | {item.bankAccount}
                        </p>
                        {item.payTime && (
                          <p style={{ margin: '4px 0 0 0', color: 'rgba(0,0,0,0.45)', fontSize: 12 }}>
                            付款时间：{item.payTime}
                          </p>
                        )}
                      </div>
                    }
                  />
                  <div style={{ fontSize: 18, fontWeight: 600, color: '#52c41a' }}>
                    ¥{item.amount.toFixed(2)}
                  </div>
                </List.Item>
              )}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
