import React, { useState } from 'react';
import Card from './Card';
import FileUpload from './FileUpload';
import Dashboard from './Dashboard';
import { TaxEvent, Invoice } from '../types';

interface WorkspaceProps {
  onFileUpload: (file: File) => void;
  taxEvents: TaxEvent[];
  invoices: Invoice[];
  onUploadClick: () => void;
}

type ActiveTab = 'upload' | 'dashboard';

const Workspace: React.FC<WorkspaceProps> = ({ onFileUpload, taxEvents, invoices, onUploadClick }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const getTabClass = (tabName: ActiveTab) => {
    return `px-4 py-2.5 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
      activeTab === tabName
        ? 'bg-blue-600 text-white shadow-md'
        : 'text-slate-600 hover:bg-slate-200'
    }`;
  };

  return (
    <Card>
      <div className="p-6">
        <div className="mb-6 flex items-center p-1 bg-slate-100 rounded-lg space-x-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={getTabClass('dashboard')}
          >
            대시보드
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={getTabClass('upload')}
          >
            계산서 업로드
          </button>
        </div>

        <div>
          {activeTab === 'dashboard' && (
            <Dashboard events={taxEvents} invoices={invoices} onUploadClick={onUploadClick} />
          )}
          {activeTab === 'upload' && (
            <div>
                <h2 className="text-xl font-bold text-slate-800 mb-4">세금계산서 업로드</h2>
                <FileUpload onFileUpload={onFileUpload} />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default Workspace;
