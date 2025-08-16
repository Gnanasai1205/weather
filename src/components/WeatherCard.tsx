import React from 'react';
import { Thermometer, Droplets, Wind, Eye } from 'lucide-react';
import { WeatherData } from '../types/weather';
import { WeatherService } from '../utils/weatherApi';

interface WeatherCardProps {
  weatherData: WeatherData;
  unit: 'C' | 'F';
  onUnitChange: (unit: 'C' | 'F') => void;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ weatherData, unit, onUnitChange }) => {
  const convertTemp = (temp: number) => {
    if (unit === 'F') {
      return Math.round((temp * 9) / 5 + 32);
    }
    return temp;
  };

  const getWeatherGradient = (condition: string) => {
    const conditions: Record<string, string> = {
      Clear: 'from-yellow-400 via-orange-500 to-red-500',
      Clouds: 'from-gray-400 via-gray-500 to-gray-600',
      Rain: 'from-blue-400 via-blue-600 to-indigo-700',
      Snow: 'from-blue-100 via-blue-300 to-blue-500',
      Thunderstorm: 'from-purple-600 via-purple-800 to-gray-900',
      Drizzle: 'from-blue-300 via-blue-500 to-blue-700',
      Mist: 'from-gray-300 via-gray-400 to-gray-500',
      Fog: 'from-gray-300 via-gray-400 to-gray-500',
    };
    return conditions[condition] || 'from-blue-400 via-blue-500 to-blue-600';
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className={`bg-gradient-to-br ${getWeatherGradient(weatherData.current.weather.main)} rounded-2xl p-6 text-white shadow-xl`}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold">{weatherData.location.name}</h2>
            <p className="text-white/80">{weatherData.location.country}</p>
          </div>
          <div className="flex gap-1 bg-white/20 rounded-lg p-1">
            <button
              onClick={() => onUnitChange('C')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all duration-200 ${
                unit === 'C' ? 'bg-white/30 text-white' : 'text-white/70 hover:text-white'
              }`}
            >
              °C
            </button>
            <button
              onClick={() => onUnitChange('F')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all duration-200 ${
                unit === 'F' ? 'bg-white/30 text-white' : 'text-white/70 hover:text-white'
              }`}
            >
              °F
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-5xl font-bold mb-2">
              {convertTemp(weatherData.current.temp)}°{unit}
            </div>
            <p className="text-lg capitalize text-white/90">
              {weatherData.current.weather.description}
            </p>
          </div>
          <img
            src={WeatherService.getWeatherIconUrl(weatherData.current.weather.icon)}
            alt={weatherData.current.weather.description}
            className="w-20 h-20"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/20 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Thermometer className="w-4 h-4" />
              <span className="text-sm text-white/80">Feels like</span>
            </div>
            <div className="text-lg font-semibold">
              {convertTemp(weatherData.current.feels_like)}°{unit}
            </div>
          </div>
          
          <div className="bg-white/20 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Droplets className="w-4 h-4" />
              <span className="text-sm text-white/80">Humidity</span>
            </div>
            <div className="text-lg font-semibold">{weatherData.current.humidity}%</div>
          </div>
          
          <div className="bg-white/20 rounded-lg p-3 col-span-2">
            <div className="flex items-center gap-2 mb-1">
              <Wind className="w-4 h-4" />
              <span className="text-sm text-white/80">Wind Speed</span>
            </div>
            <div className="text-lg font-semibold">{weatherData.current.wind_speed} km/h</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherCard;