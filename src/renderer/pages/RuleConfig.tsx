import { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Space,
  Tabs,
  message,
  Popconfirm,
  List,
  Descriptions,
  Divider,
  Row,
  Col,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  HistoryOutlined,
  SettingOutlined,
  LineChartOutlined,
} from '@ant-design/icons';
import { useAppStore } from '../store/appStore';
import type { DistributionRule, TierRule } from '../types';

const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;

export default function RuleConfig() {
  const { rules, partners, addRule, updateRule } = useAppStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<DistributionRule | null>(null);
  const [ruleType, setRuleType] = useState<'fixed' | 'tiered'>('fixed');
  const [historyVisible, setHistoryVisible] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<string | undefined>();
  const [form] = Form.useForm();

  const activeRules = rules.filter((r) => r.status === 'active');
  const historicalRules = rules.filter((r) => r.status === 'historical');

  const filteredActiveRules = selectedPartner
    ? activeRules.filter((r) => r.partnerId === selectedPartner)
    : activeRules;

  const handleAdd = () => {
    setEditingRule(null);
    setRuleType('fixed');
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (rule: DistributionRule) => {
    setEditingRule(rule);
    setRuleType(rule.type);
    form.setFieldsValue({
      name: rule.name,
      partnerId: rule.partnerId,
      platformFeeRate: rule.platformFeeRate,
      fixedRate: rule.fixedRate,
      effectiveTime: rule.effectiveTime,
      tiers: rule.tiers,
    });
    setModalVisible(true);
  };

  const handleSave = () => {
    form.validateFields().then((values) => {
      if (editingRule) {
        updateRule({
          ...editingRule,
          ...values,
          partnerName: partners.find((p) => p.id === values.partnerId)?.name || '',
        });
        message.success('规则已更新');
      } else {
        const newRule: DistributionRule = {
          id: `R${Date.now()}`,
          ...values,
          partnerName: partners.find((p) => p.id === values.partnerId)?.name || '',
          type: ruleType,
          status: 'active',
          createTime: new Date().toLocaleString(),
          version: 'v1.0',
        };
        addRule(newRule);
        message.success('规则已创建');
      }
      setModalVisible(false);
    });
  };

  const handleDisable = (rule: DistributionRule) => {
    updateRule({ ...rule, status: 'historical', expireTime: new Date().toISOString().split('T')[0] });
    message.success('规则已停用并移入历史');
  };

  const columns = [
    {
      title: '规则名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '合作方',
      dataIndex: 'partnerName',
      key: 'partnerName',
      width: 200,
    },
    {
      title: '规则类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (val: string) => (
        <Tag color={val === 'fixed' ? 'blue' : 'purple'}>
          {val === 'fixed' ? '固定比例' : '阶梯比例'}
        </Tag>
      ),
    },
    {
      title: '平台服务费',
      dataIndex: 'platformFeeRate',
      key: 'platformFeeRate',
      width: 120,
      render: (val: number) => `${val}%`,
    },
    {
      title: '合作方分成',
      key: 'partnerRate',
      width: 180,
      render: (_: any, record: DistributionRule) => {
        if (record.type === 'fixed') {
          return <Tag color="green">{record.fixedRate}%</Tag>;
        }
        return (
          <span>
            {record.tiers?.map((tier, i) => (
              <Tag key={i} style={{ marginBottom: 4 }}>
                {tier.minAmount / 10000}万-{(tier.maxAmount || 9999999) / 10000}万: {tier.rate}%
              </Tag>
            ))}
          </span>
        );
      },
    },
    {
      title: '版本',
      dataIndex: 'version',
      key: 'version',
      width: 80,
    },
    {
      title: '生效时间',
      dataIndex: 'effectiveTime',
      key: 'effectiveTime',
      width: 120,
    },
    {
      title: '操作',
      key: 'actions',
      width: 180,
      fixed: 'right' as const,
      render: (_: any, record: DistributionRule) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定停用此规则？"
            description="停用后将移入历史规则"
            onConfirm={() => handleDisable(record)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger>
              停用
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const TierRuleEditor = () => (
    <Form.List name="tiers">
      {(fields, { add, remove }) => (
        <>
          {fields.map((field, index) => (
            <div key={field.key} style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'flex-end' }}>
              <Form.Item
                {...field}
                name={[field.name, 'minAmount']}
                label={index === 0 ? '起始金额(元)' : ''}
                fieldKey={[field.fieldKey, 'minAmount']}
                style={{ marginBottom: 0 }}
              >
                <InputNumber style={{ width: 140 }} min={0} />
              </Form.Item>
              <span style={{ paddingBottom: 4 }}>~</span>
              <Form.Item
                {...field}
                name={[field.name, 'maxAmount']}
                label={index === 0 ? '结束金额(元)' : ''}
                fieldKey={[field.fieldKey, 'maxAmount']}
                style={{ marginBottom: 0 }}
              >
                <InputNumber style={{ width: 140 }} min={0} placeholder="不设上限" />
              </Form.Item>
              <Form.Item
                {...field}
                name={[field.name, 'rate']}
                label={index === 0 ? '分成比例(%)' : ''}
                fieldKey={[field.fieldKey, 'rate']}
                rules={[{ required: true, message: '请输入分成比例' }]}
                style={{ marginBottom: 0 }}
              >
                <InputNumber style={{ width: 120 }} min={0} max={100} />
              </Form.Item>
              {fields.length > 1 && (
                <Button type="text" danger onClick={() => remove(field.name)}>
                  删除
                </Button>
              )}
            </div>
          ))}
          <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
            添加阶梯
          </Button>
        </>
      )}
    </Form.List>
  );

  return (
    <div>
      <Card className="page-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <Space>
            <Select
              placeholder="筛选合作方"
              value={selectedPartner}
              onChange={setSelectedPartner}
              style={{ width: 220 }}
              allowClear
            >
              {partners.map((p) => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
          </Space>
          <Space>
            <Button icon={<HistoryOutlined />} onClick={() => setHistoryVisible(true)}>
              历史规则
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              新建规则
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={filteredActiveRules}
          rowKey="id"
          scroll={{ x: 1000 }}
          pagination={false}
        />
      </Card>

      <Card className="page-card" title="规则说明">
        <Row gutter={16}>
          <Col span={12}>
            <div style={{ padding: 16, background: '#f5f5f5', borderRadius: 8 }}>
              <h4 style={{ marginBottom: 12 }}>
                <SettingOutlined style={{ marginRight: 8 }} />
                固定比例分成
              </h4>
              <p style={{ color: 'rgba(0,0,0,0.65)', lineHeight: 1.8 }}>
                按照固定比例进行收益分配，适用于合作稳定、交易量适中的合作方。
                平台先扣除服务费，剩余部分按约定比例分配给合作方。
              </p>
            </div>
          </Col>
          <Col span={12}>
            <div style={{ padding: 16, background: '#f5f5f5', borderRadius: 8 }}>
              <h4 style={{ marginBottom: 12 }}>
                <LineChartOutlined style={{ marginRight: 8 }} />
                阶梯比例分成
              </h4>
              <p style={{ color: 'rgba(0,0,0,0.65)', lineHeight: 1.8 }}>
                根据累计交易金额阶梯式调整分成比例，鼓励合作方扩大业务规模。
                金额越高，合作方分成比例越高。
              </p>
            </div>
          </Col>
        </Row>
      </Card>

      <Modal
        title={editingRule ? '编辑分成规则' : '新建分成规则'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={600}
        okText="保存"
        cancelText="取消"
      >
        <Tabs activeKey={ruleType} onChange={(key) => setRuleType(key as 'fixed' | 'tiered')}>
          <TabPane tab="固定比例" key="fixed" />
          <TabPane tab="阶梯比例" key="tiered" />
        </Tabs>

        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="规则名称"
            rules={[{ required: true, message: '请输入规则名称' }]}
          >
            <Input placeholder="请输入规则名称" />
          </Form.Item>

          <Form.Item
            name="partnerId"
            label="合作方"
            rules={[{ required: true, message: '请选择合作方' }]}
          >
            <Select placeholder="请选择合作方">
              {partners.map((p) => (
                <Option key={p.id} value={p.id}>{p.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="platformFeeRate"
            label="平台服务费率(%)"
            rules={[{ required: true, message: '请输入平台服务费率' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} max={100} />
          </Form.Item>

          {ruleType === 'fixed' ? (
            <Form.Item
              name="fixedRate"
              label="合作方分成比例(%)"
              rules={[{ required: true, message: '请输入分成比例' }]}
            >
              <InputNumber style={{ width: '100%' }} min={0} max={100} />
            </Form.Item>
          ) : (
            <Form.Item label="阶梯设置" name="tiers">
              <TierRuleEditor />
            </Form.Item>
          )}

          <Form.Item name="effectiveTime" label="生效日期">
            <Input type="date" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="历史规则"
        open={historyVisible}
        onCancel={() => setHistoryVisible(false)}
        footer={null}
        width={800}
      >
        <List
          dataSource={historicalRules}
          renderItem={(item) => (
            <List.Item key={item.id}>
              <List.Item.Meta
                title={
                  <Space>
                    <span>{item.name}</span>
                    <Tag>{item.type === 'fixed' ? '固定比例' : '阶梯比例'}</Tag>
                    <Tag color="default">已停用</Tag>
                  </Space>
                }
                description={
                  <div>
                    <p style={{ margin: '4px 0' }}>合作方：{item.partnerName}</p>
                    <p style={{ margin: '4px 0' }}>
                      平台服务费：{item.platformFeeRate}% | 
                      合作方分成：{item.type === 'fixed' ? `${item.fixedRate}%` : '阶梯比例'}
                    </p>
                    <p style={{ margin: '4px 0', color: 'rgba(0,0,0,0.45)' }}>
                      版本：{item.version} | 有效期：{item.effectiveTime} ~ {item.expireTime}
                    </p>
                  </div>
                }
              />
              <Button type="link" size="small" onClick={() => message.info('查看详情功能开发中')}>
                查看详情
              </Button>
            </List.Item>
          )}
        />
      </Modal>
    </div>
  );
}
