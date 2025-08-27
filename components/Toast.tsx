import React, { useEffect } from 'react';
import Icon from './Icon';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);
  
  const isSuccess = type === 'success';
  const bgColor = isSuccess ? 'bg-green-500' : 'bg-red-500';
  const iconName = isSuccess ? 'check' : 'x';

  return (
    <div className="fixed top-5 right-5 z-50 animate-fade-in-down">
      <div className={`flex items-center p-4 rounded-lg shadow-2xl text-white ${bgColor}`}>
        <div className="flex-shrink-0">
          <Icon name={iconName} className="w-6 h-6"/>
        </div>
        <div className="ml-3">
          <p className="font-semibold">{message}</p>
        </div>
        <button onClick={onClose} className="ml-4 -mr-2 p-1 rounded-md hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white">
          <Icon name="x" className="w-5 h-5"/>
        </button>
      </div>
    </div>
  );
};

export default Toast;
