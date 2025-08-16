import React, { useState, useCallback } from 'react';
import { Cloud } from 'lucide-react';
import LocationSearch from './components/LocationSearch';
import WeatherCard from './components/WeatherCard';
import ForecastCard from './components/ForecastCard';
import ErrorMessage from './components/ErrorMessage';
import LoadingSpinner from './components/LoadingSpinner';
import { WeatherData } from './types/weather';
import { WeatherService } from './utils/weatherApi';

function App() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [lastQuery, setLastQuery] = useState<string>('');

  const fetchWeather = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);
    setLastQuery(query);
    
    try {
      const data = await WeatherService.fetchWeatherByCity(query);
      setWeatherData(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An unknown error occurred');
      setWeatherData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchWeatherByLocation = useCallback(async (lat: number, lon: number) => {
    setIsLoading(true);
    setError(null);
    setLastQuery('current location');
    
    try {
      const data = await WeatherService.fetchWeatherByCoordinates(lat, lon);
      setWeatherData(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An unknown error occurred');
      setWeatherData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleLocationRequest = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      return;
    }

    setIsGettingLocation(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsGettingLocation(false);
        fetchWeatherByLocation(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        setIsGettingLocation(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setError('Location access denied. Please enable location services and try again.');
            break;
          case error.POSITION_UNAVAILABLE:
            setError('Location information is unavailable. Please try searching for a city instead.');
            break;
          case error.TIMEOUT:
            setError('Location request timed out. Please try again.');
            break;
          default:
            setError('An unknown error occurred while getting your location.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  }, [fetchWeatherByLocation]);

  const handleRetry = useCallback(() => {
    if (lastQuery === 'current location') {
      handleLocationRequest();
    } else if (lastQuery) {
      fetchWeather(lastQuery);
    }
  }, [lastQuery, handleLocationRequest, fetchWeather]);

  const getBackgroundGradient = () => {
    if (weatherData) {
      const condition = weatherData.current.weather.main;
      const gradients: Record<string, string> = {
        Clear: 'from-blue-400 via-purple-400 to-purple-600',
        Clouds: 'from-gray-400 via-gray-500 to-gray-700',
        Rain: 'from-gray-600 via-blue-600 to-blue-800',
        Snow: 'from-blue-200 via-blue-400 to-blue-600',
        Thunderstorm: 'from-gray-800 via-purple-900 to-black',
        Drizzle: 'from-gray-500 via-blue-500 to-blue-700',
        Mist: 'from-gray-400 via-gray-500 to-gray-600',
        Fog: 'from-gray-400 via-gray-500 to-gray-600',
      };
      return gradients[condition] || 'from-blue-400 via-blue-500 to-blue-600';
    }
    return 'from-blue-400 via-purple-500 to-purple-600';
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getBackgroundGradient()} transition-all duration-1000`}>
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Cloud className="w-10 h-10 text-white" />
            <h1 className="text-4xl font-bold text-white">WeatherApp</h1>
          </div>
          <p className="text-white/80 text-lg">Get accurate weather forecasts for any location</p>
        </header>

        <div className="space-y-8">
          <LocationSearch
            onSearch={fetchWeather}
            onLocationRequest={handleLocationRequest}
            isLoading={isLoading}
            isGettingLocation={isGettingLocation}
          />

          {isLoading && <LoadingSpinner />}
          
          {error && (
            <ErrorMessage 
              message={error} 
              onRetry={lastQuery ? handleRetry : undefined}
            />
          )}

          {weatherData && !isLoading && (
            <>
              <WeatherCard
                weatherData={weatherData}
                unit={unit}
                onUnitChange={setUnit}
              />
              <ForecastCard
                forecast={weatherData.forecast}
                unit={unit}
              />
            </>
          )}

          {!weatherData && !isLoading && !error && (
            <div className="text-center">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-8 max-w-md mx-auto">
                <Cloud className="w-16 h-16 text-white/60 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-white mb-2">Welcome to WeatherApp</h2>
                <p className="text-white/80">
                  Enter a location or use your current location to get started with accurate weather forecasts.
                </p>
              </div>
            </div>
          )}
        </div>

        <footer className="text-center mt-12 text-white/60 text-sm">
          <p>Weather data provided by OpenWeatherMap</p>
        </footer>
      </div>
    </div>
  );
}

export default App;