import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Cargando datos...</h2>
        <p className="text-gray-600">Preparando el dashboard</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
