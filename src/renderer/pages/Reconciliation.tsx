import { useState, useMemo } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Modal,
  Form,
  Input,
  InputNumber,
  Space,
  Select,
  message,
  Tabs,
  Statistic,
  Row,
  Col,
  Checkbox,
  Alert,
  Popconfirm,
} from 'antd';
import {
  ExclamationCircleOutlined,
  EditOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileTextOutlined,
  DownloadOutlined,
  SendOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useAppStore } from '../store/appStore';
import type { Order } from '../types';

const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;

export default function Reconciliation() {
  const { orders, distributionResults, markDispute, adjustOrder, partners } = useAppStore();
  const [disputeModalVisible, setDisputeModalVisible] = useState(false);
  const [adjustModalVisible, setAdjustModalVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<string | undefined>();
  const [disputeForm] = Form.useForm();
  const [adjustForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('all');

  const disputedOrders = orders.filter((o) => o.status === 'disputed');
  const adjustedOrders = orders.filter((o) => o.adjustmentAmount !== undefined);
  const pendingOrders = orders.filter((o) => o.status === 'pending');

  const filteredOrders = useMemo(() => {
    let result = [...orders];
    if (selectedPartner) {
      result = result.filter((o) => o.partnerId === selectedPartner);
    }
    if (activeTab === 'disputed') {
      result = result.filter((o) => o.status === 'disputed');
    } else if (activeTab === 'adjusted') {
      result = result.filter((o) => o.adjustmentAmount !== undefined);
    } else if (activeTab === 'pending') {
      result = result.filter((o) => o.status === 'pending');
    }
    return result;
  }, [orders, selectedPartner, activeTab]);

  const handleMarkDispute = (order: Order) => {
    setCurrentOrder(order);
    disputeForm.resetFields();
    setDisputeModalVisible(true);
  };

  const handleDisputeConfirm = () => {
    disputeForm.validateFields().then((values) => {
      if (currentOrder) {
        markDispute(currentOrder.id, values.reason);
        message.success('已标记为争议订单');
        setDisputeModalVisible(false);
      }
    });
  };

  const handleAdjust = (order: Order) => {
    setCurrentOrder(order);
    adjustForm.resetFields();
    adjustForm.setFieldsValue({
      amount: 0,
      reason: '',
    });
    setAdjustModalVisible(true);
  };

  const handleAdjustConfirm = () => {
    adjustForm.validateFields().then((values) => {
      if (currentOrder) {
        adjustOrder(currentOrder.id, values.amount, values.reason);
        message.success('调整已保存');
        setAdjustModalVisible(false);
      }
    });
  };

  const handleGenerateList = () => {
    message.success('对账清单已生成，可在结算单中查看');
  };

  const handleResolveDispute = (order: Order) => {
    message.success(`订单 ${order.orderNo} 的争议已解决`);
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
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      align: 'right' as const,
      render: (val: number) => `¥${val.toFixed(2)}`,
    },
    {
      title: '调整金额',
      dataIndex: 'adjustmentAmount',
      key: 'adjustmentAmount',
      width: 120,
      align: 'right' as const,
      render: (val: number | undefined) =>
        val !== undefined ? (
          <span style={{ color: val >= 0 ? '#52c41a' : '#ff4d4f' }}>
            {val >= 0 ? '+' : ''}¥{val.toFixed(2)}
          </span>
        ) : (
          '-'
        ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (val: string) => {
        const statusMap: Record<string, { color: string; text: string }> = {
          completed: { color: 'success', text: '已完成' },
          refunded: { color: 'default', text: '已退款' },
          pending: { color: 'warning', text: '待确认' },
          disputed: { color: 'error', text: '有争议' },
        };
        const s = statusMap[val] || { color: 'default', text: val };
        return <Tag color={s.color}>{s.text}</Tag>;
      },
    },
    {
      title: '争议原因',
      dataIndex: 'disputeReason',
      key: 'disputeReason',
      width: 200,
      ellipsis: true,
      render: (val: string | undefined) => val || '-',
    },
    {
      title: '调整原因',
      dataIndex: 'adjustmentReason',
      key: 'adjustmentReason',
      width: 200,
      ellipsis: true,
      render: (val: string | undefined) => val || '-',
    },
    {
      title: '下单时间',
      dataIndex: 'orderDate',
      key: 'orderDate',
      width: 120,
    },
    {
      title: '操作',
      key: 'actions',
      width: 220,
      fixed: 'right' as const,
      render: (_: any, record: Order) => (
        <Space size="small">
          <Button type="link" size="small" icon={<ExclamationCircleOutlined />} onClick={() => handleMarkDispute(record)}>
            标记争议
          </Button>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleAdjust(record)}>
            金额调整
          </Button>
          {record.status === 'disputed' && (
            <Popconfirm
              title="确认解决争议？"
              onConfirm={() => handleResolveDispute(record)}
              okText="确认"
              cancelText="取消"
            >
              <Button type="link" size="small" style={{ color: '#52c41a' }}>
                解决
              </Button>
            </Popconfirm>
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
              title="争议订单"
              value={disputedOrders.length}
              valueStyle={{ color: '#ff4d4f' }}
              prefix={<ExclamationCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="待确认订单"
              value={pendingOrders.length}
              valueStyle={{ color: '#fa8c16' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="已调整订单"
              value={adjustedOrders.length}
              valueStyle={{ color: '#1677ff' }}
              prefix={<EditOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <Statistic
              title="订单总数"
              value={orders.length}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {disputedOrders.length > 0 && (
        <Alert
          message="注意"
          description={`当前有 ${disputedOrders.length} 笔争议订单待处理，请及时跟进解决。`}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <Card className="page-card" style={{ padding: 0 }}>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          tabBarExtraContent={{
            right: (
              <Space>
                <Select
                  placeholder="筛选合作方"
                  value={selectedPartner}
                  onChange={setSelectedPartner}
                  style={{ width: 200 }}
                  allowClear
                >
                  {partners.map((p) => (
                    <Option key={p.id} value={p.id}>{p.name}</Option>
                  ))}
                </Select>
                <Button icon={<DownloadOutlined />}>导出对账单</Button>
                <Button type="primary" icon={<FileTextOutlined />} onClick={handleGenerateList}>
                  生成对账清单
                </Button>
              </Space>
            ),
          }}
        >
          <TabPane tab="全部订单" key="all" />
          <TabPane tab={`争议订单 (${disputedOrders.length})`} key="disputed" />
          <TabPane tab={`待确认 (${pendingOrders.length})`} key="pending" />
          <TabPane tab={`已调整 (${adjustedOrders.length})`} key="adjusted" />
        </Tabs>

        <Table
          columns={columns}
          dataSource={filteredOrders}
          rowKey="id"
          scroll={{ x: 1400 }}
          pagination={{
            pageSize: 15,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title="标记争议订单"
        open={disputeModalVisible}
        onOk={handleDisputeConfirm}
        onCancel={() => setDisputeModalVisible(false)}
        okText="确认标记"
        cancelText="取消"
        width={500}
      >
        <div style={{ marginBottom: 16 }}>
          <p><strong>订单号：</strong>{currentOrder?.orderNo}</p>
          <p><strong>订单金额：</strong>¥{currentOrder?.amount.toFixed(2)}</p>
        </div>
        <Form form={disputeForm} layout="vertical">
          <Form.Item
            name="reason"
            label="争议原因"
            rules={[{ required: true, message: '请填写争议原因' }]}
          >
            <TextArea rows={4} placeholder="请详细描述争议原因" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="金额调整"
        open={adjustModalVisible}
        onOk={handleAdjustConfirm}
        onCancel={() => setAdjustModalVisible(false)}
        okText="确认调整"
        cancelText="取消"
        width={500}
      >
        <div style={{ marginBottom: 16 }}>
          <p><strong>订单号：</strong>{currentOrder?.orderNo}</p>
          <p><strong>原订单金额：</strong>¥{currentOrder?.amount.toFixed(2)}</p>
        </div>
        <Form form={adjustForm} layout="vertical">
          <Form.Item
            name="amount"
            label="调整金额（元）"
            rules={[{ required: true, message: '请输入调整金额' }]}
            extra="正数为增加，负数为扣减"
          >
            <InputNumber style={{ width: '100%' }} placeholder="请输入调整金额" />
          </Form.Item>
          <Form.Item
            name="reason"
            label="调整原因"
            rules={[{ required: true, message: '请填写调整原因' }]}
          >
            <TextArea rows={4} placeholder="请详细描述调整原因" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
