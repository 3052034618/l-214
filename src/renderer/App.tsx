import { useState } from 'react';
import {
  ImportOutlined,
  SettingOutlined,
  CalculatorOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  UserOutlined,
} from '@ant-design/icons';
import TransactionImport from './pages/TransactionImport';
import RuleConfig from './pages/RuleConfig';
import DistributionTrial from './pages/DistributionTrial';
import Reconciliation from './pages/Reconciliation';
import Settlement from './pages/Settlement';

const menuItems = [
  { key: 'import', label: '交易导入', icon: ImportOutlined },
  { key: 'rules', label: '规则配置', icon: SettingOutlined },
  { key: 'trial', label: '分成试算', icon: CalculatorOutlined },
  { key: 'reconciliation', label: '对账确认', icon: CheckCircleOutlined },
  { key: 'settlement', label: '结算单', icon: FileTextOutlined },
];

const pageTitles: Record<string, string> = {
  import: '交易导入',
  rules: '规则配置',
  trial: '分成试算',
  reconciliation: '对账确认',
  settlement: '结算单',
};

export default function App() {
  const [activeKey, setActiveKey] = useState('import');

  const renderPage = () => {
    switch (activeKey) {
      case 'import':
        return <TransactionImport />;
      case 'rules':
        return <RuleConfig />;
      case 'trial':
        return <DistributionTrial />;
      case 'reconciliation':
        return <Reconciliation />;
      case 'settlement':
        return <Settlement />;
      default:
        return <TransactionImport />;
    }
  };

  return (
    <div className="app-container">
      <aside className="app-sidebar">
        <div className="app-sidebar-logo">
          <FileTextOutlined style={{ marginRight: 8 }} />
          收益分配系统
        </div>
        <nav className="app-sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.key}
                className={`app-sidebar-menu-item ${activeKey === item.key ? 'active' : ''}`}
                onClick={() => setActiveKey(item.key)}
              >
                <Icon />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>
      </aside>
      <main className="app-main">
        <header className="app-header">
          <div className="app-header-title">{pageTitles[activeKey]}</div>
          <div className="app-header-user">
            <UserOutlined />
            <span>财务管理员</span>
          </div>
        </header>
        <div className="app-content">{renderPage()}</div>
      </main>
    </div>
  );
}
