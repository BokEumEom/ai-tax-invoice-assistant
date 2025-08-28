import { useCallback } from 'react';
import { NotificationSettings } from '../types';
import { sendTestTeamsNotification } from '../services/notificationService';
import { useAppOptimized } from './useAppOptimized';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../constants/appConstants';

/**
 * 설정 관리 관련 비즈니스 로직을 담당하는 커스텅 훅
 */
export const useSettingsManagement = () => {
  const {
    notificationSettings,
    setNotificationSettings,
    setToast,
  } = useAppOptimized();

  // 알림 설정 저장
  const handleSaveSettings = useCallback((newSettings: NotificationSettings) => {
    setNotificationSettings(newSettings);
    setToast({ message: SUCCESS_MESSAGES.SETTINGS.SAVED, type: 'success' });
  }, [setNotificationSettings, setToast]);
  
  // Teams 테스트 알림 전송
  const handleSendTestNotification = useCallback(async (webhookUrl: string) => {
    if (!webhookUrl) {
      setToast({ message: ERROR_MESSAGES.NOTIFICATION.WEBHOOK_REQUIRED, type: 'error' });
      return;
    }
    
    try {
      const result = await sendTestTeamsNotification(webhookUrl);
      setToast({
        message: result.message,
        type: result.success ? 'success' : 'error',
      });
    } catch (error) {
      console.error('Failed to send test notification:', error);
      setToast({ 
        message: ERROR_MESSAGES.NOTIFICATION.SEND_FAILED, 
        type: 'error' 
      });
    }
  }, [setToast]);

  return {
    notificationSettings,
    handleSaveSettings,
    handleSendTestNotification,
  };
};
