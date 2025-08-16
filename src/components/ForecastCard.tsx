import React from 'react';
import { ForecastDay } from '../types/weather';
import { WeatherService } from '../utils/weatherApi';

interface ForecastCardProps {
  forecast: ForecastDay[];
  unit: 'C' | 'F';
}

const ForecastCard: React.FC<ForecastCardProps> = ({ forecast, unit }) => {
  const convertTemp = (temp: number) => {
    if (unit === 'F') {
      return Math.round((temp * 9) / 5 + 32);
    }
    return temp;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-6">
      <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">5-Day Forecast</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {forecast.map((day, index) => (
          <div
            key={index}
            className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-200 hover:scale-105"
          >
            <div className="text-center">
              <p className="font-semibold text-gray-800 mb-2">
                {index === 0 ? 'Today' : formatDate(day.date)}
              </p>
              
              <img
                src={WeatherService.getWeatherIconUrl(day.weather.icon)}
                alt={day.weather.description}
                className="w-12 h-12 mx-auto mb-2"
              />
              
              <p className="text-sm text-gray-600 capitalize mb-2 h-8 flex items-center justify-center">
                {day.weather.description}
              </p>
              
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">High:</span>
                  <span className="font-semibold text-red-600">
                    {convertTemp(day.temp.max)}°{unit}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Low:</span>
                  <span className="font-semibold text-blue-600">
                    {convertTemp(day.temp.min)}°{unit}
                  </span>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-200 space-y-1">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Humidity:</span>
                  <span>{day.humidity}%</span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Wind:</span>
                  <span>{day.wind_speed} km/h</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ForecastCard;