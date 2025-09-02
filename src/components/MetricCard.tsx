import React from 'react';

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'indigo' | 'teal' | 'pink' | 'red';
  trend?: string;
  size?: 'normal' | 'small';
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon,
  color = 'blue',
  trend,
  size = 'normal'
}) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    indigo: 'bg-indigo-500',
    teal: 'bg-teal-500',
    pink: 'bg-pink-500',
    red: 'bg-red-500'
  };

  const sizeClasses = {
    normal: 'p-6',
    small: 'p-4'
  };

  const textSizeClasses = {
    normal: 'text-2xl',
    small: 'text-xl'
  };

  return (
    <div className={`bg-white rounded-lg shadow-md ${sizeClasses[size]} hover:shadow-lg transition-shadow duration-300`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${colorClasses[color]} text-white`}>
              {icon}
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600">{title}</h3>
              {trend && (
                <p className="text-xs text-green-600 font-medium">{trend}</p>
              )}
            </div>
          </div>
          <p className={`font-bold text-gray-900 ${textSizeClasses[size]}`}>
            {value}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
