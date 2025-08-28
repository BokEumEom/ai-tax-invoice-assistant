import React from 'react';

interface ChartData {
  month?: string;
  revenue?: number;
  tax?: number;
  count?: number;
  label?: string;
  value?: number;
}

interface ChartComponentProps {
  data: ChartData[];
  type: 'line' | 'pie' | 'bar';
  className?: string;
}

/**
 * 간단한 차트 컴포넌트
 * 실제 프로덕션에서는 Chart.js, Recharts 등의 라이브러리를 사용하는 것을 권장합니다.
 */
const ChartComponent: React.FC<ChartComponentProps> = ({ 
  data, 
  type, 
  className = '' 
}) => {
  if (!data || data.length === 0) {
    return (
      <div className={`flex items-center justify-center h-64 text-gray-500 ${className}`}>
        데이터가 없습니다
      </div>
    );
  }

  const renderChart = () => {
    switch (type) {
      case 'line':
        return (
          <div className="space-y-2">
            {data.map((item, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="w-20 text-sm text-gray-600">
                  {item.month || item.label}
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${Math.min((item.revenue || item.value || 0) / Math.max(...data.map(d => d.revenue || d.value || 0)) * 100, 100)}%` 
                    }}
                  />
                </div>
                <div className="w-16 text-sm font-medium text-gray-900">
                  {item.revenue || item.value ? (item.revenue || item.value)?.toLocaleString() : '0'}
                </div>
              </div>
            ))}
          </div>
        );

      case 'pie':
        return (
          <div className="space-y-3">
            {data.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ 
                      backgroundColor: `hsl(${(index * 137.5) % 360}, 70%, 60%)` 
                    }}
                  />
                  <span className="text-sm text-gray-700">
                    {item.month || item.label}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {item.revenue || item.value ? (item.revenue || item.value)?.toLocaleString() : '0'}
                </span>
              </div>
            ))}
          </div>
        );

      case 'bar':
        return (
          <div className="space-y-2">
            {data.map((item, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="w-20 text-sm text-gray-600">
                  {item.month || item.label}
                </div>
                <div className="flex-1 bg-gray-200 rounded h-6">
                  <div 
                    className="bg-green-600 h-6 rounded transition-all duration-300"
                    style={{ 
                      width: `${Math.min((item.revenue || item.value || 0) / Math.max(...data.map(d => d.revenue || d.value || 0)) * 100, 100)}%` 
                    }}
                  />
                </div>
                <div className="w-16 text-sm font-medium text-gray-900">
                  {item.revenue || item.value ? (item.revenue || item.value)?.toLocaleString() : '0'}
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <div className="text-center text-gray-500">
            지원하지 않는 차트 타입입니다
          </div>
        );
    }
  };

  return (
    <div className={`${className}`}>
      {renderChart()}
    </div>
  );
};

export default ChartComponent;
