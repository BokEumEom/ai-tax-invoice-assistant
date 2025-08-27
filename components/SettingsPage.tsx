
import React from 'react';
import { NotificationSettings as NotificationSettingsType } from '../types';
import NotificationSettings from './NotificationSettings';

interface SettingsPageProps {
  settings: NotificationSettingsType;
  onSave: (settings: NotificationSettingsType) => void;
  onSendTest: (webhookUrl: string) => Promise<void>;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ settings, onSave, onSendTest }) => {
  return (
    <div className="max-w-3xl mx-auto">
        <NotificationSettings settings={settings} onSave={onSave} onSendTest={onSendTest} />
    </div>
  );
};

export default SettingsPage;
