import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Table,
  Button,
  Select,
  DatePicker,
  Space,
  Tag,
  message,
  Alert,
  Statistic,
  Tooltip,
  Modal,
} from 'antd';
import {
  CalculatorOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  EyeOutlined,
  ReloadOutlined,
  DollarOutlined,
  PercentageOutlined,
} from '@ant-design/icons';
import { useAppStore } from '../store/appStore';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;

export default function DistributionTrial() {
  const {
    orders,
    rules,
    partners,
    products,
    distributionResults,
    calculateDistribution,
    filterConditions,
    setFilterConditions,
  } = useAppStore();

  const [selectedProduct, setSelectedProduct] = useState<string | undefined>(filterConditions.productId);
  const [selectedPartner, setSelectedPartner] = useState<string | undefined>(filterConditions.partnerId);
  const [dateRange, setDateRange] = useState<any>(null);
  const [showAbnormalOnly, setShowAbnormalOnly] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedResult, setSelectedResult] = useState<any>(null);

  useEffect(() => {
    calculateDistribution();
  }, []);

  const handleCalculate = () => {
    setFilterConditions({
      productId: selectedProduct,
      partnerId: selectedPartner,
      dateRange: dateRange?.map((d: any) => d.format('YYYY-MM-DD')),
    });
    calculateDistribution();
    message.success('试算完成');
  };

  const handleReset = () => {
    setSelectedProduct(undefined);
    setSelectedPartner(undefined);
    setDateRange(null);
    setShowAbnormalOnly(false);
  };

  const displayResults = useMemo(() => {
    let results = [...distributionResults];
    if (showAbnormalOnly) {
      results = results.filter((r) => r.isAbnormal);
    }
    return results;
  }, [distributionResults, showAbnormalOnly]);

  const summary = useMemo(() => {
    const totalAmount = distributionResults.reduce((sum, r) => sum + r.totalAmount, 0);
    const totalRefund = distributionResults.reduce((sum, r) => sum + r.refundAmount, 0);
    const totalNet = distributionResults.reduce((sum, r) => sum + r.netAmount, 0);
    const totalPlatformFee = distributionResults.reduce((sum, r) => sum + r.platformFee, 0);
    const totalPartnerShare = distributionResults.reduce((sum, r) => sum + r.partnerShare, 0);
    const abnormalCount = distributionResults.filter((r) => r.isAbnormal).length;

    const partnerShares: Record<string, number> = {};
    distributionResults.forEach((r) => {
      if (!partnerShares[r.partnerName]) {
        partnerShares[r.partnerName] = 0;
      }
      partnerShares[r.partnerName] += r.partnerShare;
    });

    return {
      totalAmount,
      totalRefund,
      totalNet,
      totalPlatformFee,
      totalPartnerShare,
      abnormalCount,
      partnerShares,
      orderCount: distributionResults.length,
    };
  }, [distributionResults]);

  const handleViewDetail = (record: any) => {
    setSelectedResult(record);
    setDetailModalVisible(true);
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160,
      fixed: 'left' as const,
    },
    {
      title: '产品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 180,
    },
    {
      title: '合作方',
      dataIndex: 'partnerName',
      key: 'partnerName',
      width: 180,
    },
    {
      title: '订单金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 120,
      align: 'right' as const,
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
    {
      title: '退款金额',
      dataIndex: 'refundAmount',
      key: 'refundAmount',
      width: 120,
      align: 'right' as const,
      render: (val: number) => (val > 0 ? <span style={{ color: '#ff4d4f' }}>-¥{val.toFixed(2)}</span> : '-'),
    },
    {
      title: '净金额',
      dataIndex: 'netAmount',
      key: 'netAmount',
      width: 120,
      align: 'right' as const,
      render: (val: number) => <strong>¥{val.toFixed(2)}</strong>,
    },
    {
      title: '平台服务费',
      dataIndex: 'platformFee',
      key: 'platformFee',
      width: 120,
      align: 'right' as const,
      render: (val: number) => <span style={{ color: '#fa8c16' }}>¥{val.toFixed(2)}</span>,
    },
    {
      title: '合作方分成',
      dataIndex: 'partnerShare',
      key: 'partnerShare',
      width: 130,
      align: 'right' as const,
      render: (val: number) => <span style={{ color: '#52c41a' }}>¥{val.toFixed(2)}</span>,
    },
    {
      title: '适用规则',
      dataIndex: 'ruleName',
      key: 'ruleName',
      width: 200,
      ellipsis: true,
    },
    {
      title: '状态',
      key: 'status',
      width: 100,
      render: (_: any, record: any) =>
        record.isAbnormal ? (
          <Tag color="error" icon={<WarningOutlined />}>
            异常
          </Tag>
        ) : (
          <Tag color="success">正常</Tag>
        ),
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
          详情
        </Button>
      ),
    },
  ];

  return (
    <div>
      {summary.abnormalCount > 0 && (
        <Alert
          message="分成异常提示"
          description={`检测到 ${summary.abnormalCount} 笔订单分成金额存在异常波动，请仔细核对相关订单的分成规则和交易金额。`}
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 16 }}
          action={
            <Button size="small" type="primary" onClick={() => setShowAbnormalOnly(true)}>
              查看异常
            </Button>
          }
        />
      )}

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="订单总数"
              value={summary.orderCount}
              suffix="笔"
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="净交易金额"
              value={summary.totalNet}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#1677ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平台服务费"
              value={summary.totalPlatformFee}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#fa8c16' }}
              suffix={
                <Tooltip title="占净金额比例">
                  <PercentageOutlined style={{ fontSize: 14, color: '#999' }} />
                </Tooltip>
              }
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="合作方总分成"
              value={summary.totalPartnerShare}
              precision={2}
              prefix="¥"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card className="page-card" style={{ padding: 0 }}>
        <div style={{ padding: 20, borderBottom: '1px solid #f0f0f0' }}>
          <Space wrap>
            <Select
              placeholder="选择产品"
              value={selectedProduct}
              onChange={setSelectedProduct}
              style={{ width: 180 }}
              allowClear
            >
              {products.map((p) => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
            <Select
              placeholder="选择合作方"
              value={selectedPartner}
              onChange={setSelectedPartner}
              style={{ width: 200 }}
              allowClear
            >
              {partners.map((p) => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
            <RangePicker value={dateRange} onChange={setDateRange} style={{ width: 260 }} />
            <Button
              type={showAbnormalOnly ? 'primary' : 'default'}
              icon={<WarningOutlined />}
              onClick={() => setShowAbnormalOnly(!showAbnormalOnly)}
            >
              {showAbnormalOnly ? '显示全部' : '仅看异常'}
            </Button>
            <Button type="primary" icon={<CalculatorOutlined />} onClick={handleCalculate}>
              开始试算
            </Button>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>
              重置
            </Button>
          </Space>
        </div>

        <div style={{ padding: '12px 20px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'rgba(0,0,0,0.45)' }}>
            共 <strong>{displayResults.length}</strong> 条试算结果
          </span>
          <Space>
            <span style={{ color: '#ff4d4f' }}>
              <WarningOutlined /> 异常订单：{summary.abnormalCount} 笔
            </span>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={displayResults}
          rowKey="orderId"
          scroll={{ x: 1400 }}
          pagination={{
            pageSize: 15,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Card className="page-card" title="合作方分成汇总">
        <Row gutter={16}>
          {Object.entries(summary.partnerShares).map(([name, amount]) => (
            <Col span={6} key={name}>
              <Card size="small" style={{ background: '#f9f9f9' }}>
                <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)', marginBottom: 4 }}>{name}</div>
                <div style={{ fontSize: 20, fontWeight: 600, color: '#52c41a' }}>
                  ¥{amount.toFixed(2)}
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      <Modal
        title="分成明细"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={500}
      >
        {selectedResult && (
          <div>
            <Row style={{ marginBottom: 12 }}>
              <Col span={10}>订单号：</Col>
              <Col span={14} style={{ fontWeight: 500 }}>{selectedResult.orderNo}</Col>
            </Row>
            <Row style={{ marginBottom: 12 }}>
              <Col span={10}>产品名称：</Col>
              <Col span={14}>{selectedResult.productName}</Col>
            </Row>
            <Row style={{ marginBottom: 12 }}>
              <Col span={10}>合作方：</Col>
              <Col span={14}>{selectedResult.partnerName}</Col>
            </Row>
            <div style={{ borderTop: '1px solid #f0f0f0', margin: '12px 0', paddingTop: 12 }}>
              <Row style={{ marginBottom: 8 }}>
                <Col span={10}>订单金额：</Col>
                <Col span={14} style={{ textAlign: 'right' }}>¥{selectedResult.totalAmount.toFixed(2)}</Col>
              </Row>
              <Row style={{ marginBottom: 8 }}>
                <Col span={10}>扣除退款：</Col>
                <Col span={14} style={{ textAlign: 'right', color: '#ff4d4f' }}>-¥{selectedResult.refundAmount.toFixed(2)}</Col>
              </Row>
              <Row style={{ marginBottom: 8, fontWeight: 500 }}>
                <Col span={10}>净交易金额：</Col>
                <Col span={14} style={{ textAlign: 'right' }}>¥{selectedResult.netAmount.toFixed(2)}</Col>
              </Row>
            </div>
            <div style={{ borderTop: '1px solid #f0f0f0', margin: '12px 0', paddingTop: 12 }}>
              <Row style={{ marginBottom: 8 }}>
                <Col span={10}>平台服务费：</Col>
                <Col span={14} style={{ textAlign: 'right', color: '#fa8c16' }}>¥{selectedResult.platformFee.toFixed(2)}</Col>
              </Row>
              <Row style={{ marginBottom: 8, fontWeight: 600 }}>
                <Col span={10}>合作方分成：</Col>
                <Col span={14} style={{ textAlign: 'right', color: '#52c41a', fontSize: 16 }}>¥{selectedResult.partnerShare.toFixed(2)}</Col>
              </Row>
              <Row style={{ marginBottom: 8 }}>
                <Col span={10}>平台分成：</Col>
                <Col span={14} style={{ textAlign: 'right' }}>¥{selectedResult.platformShare.toFixed(2)}</Col>
              </Row>
            </div>
            <Row style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f0f0f0' }}>
              <Col span={10}>适用规则：</Col>
              <Col span={14} style={{ color: '#1677ff' }}>{selectedResult.ruleName}</Col>
            </Row>
            {selectedResult.isAbnormal && (
              <Alert
                message="异常提示"
                description={selectedResult.abnormalReason}
                type="warning"
                showIcon
                style={{ marginTop: 16 }}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
