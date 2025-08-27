
import React, { useState } from 'react';
import { NotificationSettings as NotificationSettingsType, NotificationChannel } from '../types';
import Button from './Button';
import Icon from './Icon';

interface NotificationSettingsProps {
  settings: NotificationSettingsType;
  onSave: (settings: NotificationSettingsType) => void;
  onSendTest: (webhookUrl: string) => Promise<void>;
}

const channelInfo = {
  [NotificationChannel.Slack]: { name: 'Slack', icon: 'chat-bubble' },
  [NotificationChannel.Teams]: { name: 'Teams', icon: 'chat-bubble' },
  [NotificationChannel.Email]: { name: 'Email', icon: 'envelope' },
  [NotificationChannel.App]: { name: 'App', icon: 'notification' },
};


const NotificationSettings: React.FC<NotificationSettingsProps> = ({ settings, onSave, onSendTest }) => {
  const [currentSettings, setCurrentSettings] = useState(settings);
  const [isTesting, setIsTesting] = useState(false);

  const handleToggle = (channel: NotificationChannel) => {
    setCurrentSettings(prev => ({
      ...prev,
      [channel]: { ...prev[channel], enabled: !prev[channel].enabled },
    }));
  };

  const handleTimingChange = (channel: NotificationChannel, timing: string) => {
    setCurrentSettings(prev => ({
      ...prev,
      [channel]: { ...prev[channel], timing },
    }));
  };
  
  const handleWebhookUrlChange = (url: string) => {
    setCurrentSettings(prev => ({
      ...prev,
      [NotificationChannel.Teams]: { ...prev[NotificationChannel.Teams], webhookUrl: url },
    }));
  };
  
  const handleSendTest = async () => {
    const url = currentSettings[NotificationChannel.Teams].webhookUrl;
    if (url) {
      setIsTesting(true);
      await onSendTest(url);
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    onSave(currentSettings);
  };

  return (
    <>
      <div className="space-y-6">
        {Object.values(NotificationChannel).map(channel => (
          <div key={channel} className="bg-white rounded-lg p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                 <Icon name={channelInfo[channel].icon} className="w-6 h-6 text-slate-500" />
                 <label className="text-lg font-semibold text-slate-800">{channelInfo[channel].name}</label>
              </div>
              <button
                type="button"
                className={`${currentSettings[channel].enabled ? 'bg-blue-600' : 'bg-gray-200'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
                onClick={() => handleToggle(channel)}
                aria-pressed={currentSettings[channel].enabled}
              >
                <span className={`${currentSettings[channel].enabled ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`} />
              </button>
            </div>
            {currentSettings[channel].enabled && (
              <div className="mt-4 pt-4 border-t border-gray-200 animate-fade-in-down">
                <label className="text-sm font-medium text-slate-600 block mb-1.5">알림 시점</label>
                <div className="relative">
                    <select
                      value={currentSettings[channel].timing}
                      onChange={(e) => handleTimingChange(channel, e.target.value)}
                      className="appearance-none w-full bg-gray-800 text-white rounded-md py-2.5 px-3 leading-tight focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500"
                    >
                      <option>마감일 당일</option>
                      <option>1일 전</option>
                      <option>3일 전</option>
                      <option>1주일 전</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-400">
                        <Icon name="chevron-down" className="w-4 h-4"/>
                    </div>
                </div>
                 {channel === NotificationChannel.Teams && (
                  <div className="mt-4">
                    <label htmlFor="webhookUrl" className="text-sm font-medium text-slate-600 block mb-1.5">Webhook URL</label>
                    <div className="flex items-center space-x-2">
                      <input
                        id="webhookUrl"
                        type="password"
                        value={currentSettings.Teams.webhookUrl || ''}
                        onChange={(e) => handleWebhookUrlChange(e.target.value)}
                        className="flex-1 w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="https://your-tenant.webhook.office.com/..."
                      />
                      <Button variant="secondary" size="md" onClick={handleSendTest} disabled={isTesting || !currentSettings.Teams.webhookUrl}>
                        {isTesting ? <Icon name="spinner" className="animate-spin w-5 h-5" /> : '테스트 발송'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-8 pt-5 text-right">
        <Button onClick={handleSave}>설정 저장</Button>
      </div>
    </>
  );
};

export default NotificationSettings;
