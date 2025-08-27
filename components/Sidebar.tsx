
import React from 'react';
import Icon from './Icon';
import { Page } from '../App';
import Card from './Card';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

interface NavItemProps {
  icon: string;
  label: string;
  page: Page;
  isActive: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isActive, onClick }) => {
  const baseClasses = "flex items-center px-4 py-3 text-sm font-medium rounded-lg cursor-pointer transition-colors duration-200";
  const activeClasses = "bg-blue-600 text-white shadow-lg";
  const inactiveClasses = "text-gray-600 hover:bg-gray-200 hover:text-gray-900";

  return (
    <a onClick={onClick} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}>
      <Icon name={icon} className="w-6 h-6 mr-3" />
      <span>{label}</span>
    </a>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col p-4">
      <div className="flex items-center space-x-3 px-2 mb-8">
          <div className="bg-blue-600 p-2 rounded-lg shadow-md">
              <Icon name="report" className="w-6 h-6 text-white"/>
          </div>
          <h1 className="text-xl font-bold text-slate-900">AI Invoice</h1>
      </div>
      
      <nav className="flex-1 space-y-2">
        <NavItem 
          icon="home" 
          label="대시보드" 
          page="dashboard"
          isActive={activePage === 'dashboard'} 
          onClick={() => setActivePage('dashboard')} 
        />
         <NavItem 
          icon="chat-bubble" 
          label="AI 비서와 대화"
          page="chat"
          isActive={activePage === 'chat'} 
          onClick={() => setActivePage('chat')} 
        />
        <NavItem 
          icon="collection" 
          label="전체 계산서"
          page="invoices"
          isActive={activePage === 'invoices'} 
          onClick={() => setActivePage('invoices')} 
        />
        <NavItem 
          icon="report" 
          label="월별 리포트" 
          page="reports"
          isActive={activePage === 'reports'} 
          onClick={() => setActivePage('reports')} 
        />
        <NavItem 
          icon="cog" 
          label="설정"
          page="settings" 
          isActive={activePage === 'settings'} 
          onClick={() => setActivePage('settings')} 
        />
      </nav>

      <div className="mt-auto">
        <Card className="bg-gray-100">
            <div className="p-4 text-center">
                <p className="text-sm font-semibold text-gray-800">Need help?</p>
                <p className="text-xs text-gray-600 mt-1">Visit our support center</p>
            </div>
        </Card>
      </div>
    </div>
  );
};

export default Sidebar;
