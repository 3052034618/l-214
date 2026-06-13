import { useState, useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Table,
  Button,
  Select,
  DatePicker,
  Space,
  Upload,
  Tag,
  message,
  Input,
} from 'antd';
import type { UploadFile } from 'antd/es/upload/interface';
import {
  ImportOutlined,
  SearchOutlined,
  ReloadOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useAppStore } from '../store/appStore';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Option } = Select;

const statusMap: Record<string, { color: string; text: string }> = {
  completed: { color: 'success', text: '已完成' },
  refunded: { color: 'default', text: '已退款' },
  pending: { color: 'warning', text: '待确认' },
  disputed: { color: 'error', text: '有争议' },
};

export default function TransactionImport() {
  const { orders, products, partners, addOrders, setFilterConditions, filterConditions } = useAppStore();
  const [selectedProduct, setSelectedProduct] = useState<string | undefined>(filterConditions.productId);
  const [selectedPartner, setSelectedPartner] = useState<string | undefined>(filterConditions.partnerId);
  const [dateRange, setDateRange] = useState<any>(null);
  const [status, setStatus] = useState<string | undefined>();
  const [searchText, setSearchText] = useState('');

  const filteredOrders = useMemo(() => {
    let result = [...orders];
    
    if (selectedProduct) {
      result = result.filter((o) => o.productId === selectedProduct);
    }
    if (selectedPartner) {
      result = result.filter((o) => o.partnerId === selectedPartner);
    }
    if (dateRange && dateRange.length === 2) {
      const start = dateRange[0].format('YYYY-MM-DD');
      const end = dateRange[1].format('YYYY-MM-DD');
      result = result.filter((o) => o.orderDate >= start && o.orderDate <= end);
    }
    if (status) {
      result = result.filter((o) => o.status === status);
    }
    if (searchText) {
      result = result.filter(
        (o) =>
          o.orderNo.includes(searchText) ||
          o.productName.includes(searchText) ||
          o.buyerName.includes(searchText)
      );
    }
    
    return result;
  }, [orders, selectedProduct, selectedPartner, dateRange, status, searchText]);

  const stats = useMemo(() => {
    const completed = orders.filter((o) => o.status === 'completed');
    const totalAmount = completed.reduce((sum, o) => sum + o.amount, 0);
    const refundAmount = orders.filter((o) => o.status === 'refunded').reduce((sum, o) => sum + o.refundAmount, 0);
    const productCount = new Set(orders.map((o) => o.productId)).size;
    const partnerCount = new Set(orders.map((o) => o.partnerId)).size;
    
    return { totalAmount, refundAmount, productCount, partnerCount, orderCount: orders.length };
  }, [orders]);

  const handleSearch = () => {
    setFilterConditions({
      productId: selectedProduct,
      partnerId: selectedPartner,
      dateRange: dateRange?.map((d: any) => d.format('YYYY-MM-DD')),
      status,
    });
    message.success('筛选条件已应用');
  };

  const handleReset = () => {
    setSelectedProduct(undefined);
    setSelectedPartner(undefined);
    setDateRange(null);
    setStatus(undefined);
    setSearchText('');
    setFilterConditions({});
  };

  const handleUpload = (file: UploadFile) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter((l) => l.trim());
        if (lines.length < 2) {
          message.error('文件格式不正确');
          return;
        }
        
        const newOrders = lines.slice(1).map((line, index) => {
          const cols = line.split(',');
          return {
            id: `IMP${Date.now()}${index}`,
            orderNo: cols[0] || `DD${Date.now()}${index}`,
            productId: cols[1] || '',
            productName: cols[2] || '未知产品',
            partnerId: cols[3] || '',
            partnerName: cols[4] || '未知合作方',
            amount: parseFloat(cols[5]) || 0,
            refundAmount: parseFloat(cols[6]) || 0,
            status: (cols[7] as any) || 'completed',
            orderDate: cols[8] || dayjs().format('YYYY-MM-DD'),
            payDate: cols[9] || dayjs().format('YYYY-MM-DD'),
            buyerName: cols[10] || '未知客户',
          };
        });
        
        addOrders(newOrders);
        message.success(`成功导入 ${newOrders.length} 条订单`);
      } catch (err) {
        message.error('导入失败：文件解析错误');
      }
    };
    reader.readAsText(file as any);
    return false;
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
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
      title: '退款金额',
      dataIndex: 'refundAmount',
      key: 'refundAmount',
      width: 120,
      align: 'right' as const,
      render: (val: number) => (val > 0 ? `¥${val.toFixed(2)}` : '-'),
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (val: string) => {
        const s = statusMap[val] || { color: 'default', text: val };
        return <Tag color={s.color}>{s.text}</Tag>;
      },
    },
    {
      title: '购买方',
      dataIndex: 'buyerName',
      key: 'buyerName',
      width: 120,
    },
    {
      title: '下单时间',
      dataIndex: 'orderDate',
      key: 'orderDate',
      width: 120,
    },
  ];

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-card-label">订单总数</div>
            <div className="stat-card-value">{stats.orderCount}</div>
            <div className="stat-card-trend">
              <ShoppingCartOutlined /> 笔交易
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-card-label">交易总额</div>
            <div className="stat-card-value">¥{stats.totalAmount.toFixed(2)}</div>
            <div className="stat-card-trend">
              <DollarOutlined /> 已完成订单
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-card-label">退款金额</div>
            <div className="stat-card-value" style={{ color: '#ff4d4f' }}>¥{stats.refundAmount.toFixed(2)}</div>
            <div className="stat-card-trend down">
              <FileTextOutlined /> 退款订单
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-card-label">涉及合作方</div>
            <div className="stat-card-value">{stats.partnerCount}</div>
            <div className="stat-card-trend">
              <TeamOutlined /> 家合作方
            </div>
          </div>
        </Col>
      </Row>

      <Card className="page-card" style={{ padding: 0 }}>
        <div style={{ padding: 20, borderBottom: '1px solid #f0f0f0' }}>
          <Space wrap>
            <Input
              placeholder="搜索订单号/产品/客户"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 240 }}
              allowClear
            />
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
            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              style={{ width: 260 }}
            />
            <Select
              placeholder="订单状态"
              value={status}
              onChange={setStatus}
              style={{ width: 140 }}
              allowClear
            >
              <Option value="completed">已完成</Option>
              <Option value="refunded">已退款</Option>
              <Option value="pending">待确认</Option>
              <Option value="disputed">有争议</Option>
            </Select>
            <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
              筛选
            </Button>
            <Button icon={<ReloadOutlined />} onClick={handleReset}>
              重置
            </Button>
          </Space>
        </div>

        <div style={{ padding: '12px 20px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'rgba(0,0,0,0.45)' }}>
            共 <strong>{filteredOrders.length}</strong> 条订单
          </span>
          <Upload
            accept=".csv"
            showUploadList={false}
            beforeUpload={handleUpload as any}
          >
            <Button type="primary" icon={<ImportOutlined />}>
              导入订单
            </Button>
          </Upload>
        </div>

        <Table
          columns={columns}
          dataSource={filteredOrders}
          rowKey="id"
          scroll={{ x: 1100 }}
          pagination={{
            pageSize: 15,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>
    </div>
  );
}
