import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 text-center shadow-lg border border-gray-200">
        <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Loading Weather Data</h3>
        <p className="text-gray-600">Please wait while we fetch the latest weather information...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;