import { WeatherData, ApiError } from '../types/weather';

const API_KEY = 'edd337922b56530647448ed135f1ab57';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export class WeatherService {
  private static handleApiError(response: Response): never {
    if (response.status === 404) {
      throw new Error('Location not found. Please check the city name and try again.');
    } else if (response.status === 401) {
      throw new Error('API key is invalid. Please check your OpenWeatherMap API key.');
    } else if (response.status >= 500) {
      throw new Error('Weather service is temporarily unavailable. Please try again later.');
    } else {
      throw new Error('Failed to fetch weather data. Please try again.');
    }
  }

  static async fetchWeatherByCity(city: string): Promise<WeatherData> {
    try {
      const currentResponse = await fetch(
        `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
      );

      if (!currentResponse.ok) {
        this.handleApiError(currentResponse);
      }

      const currentData = await currentResponse.json();

      const forecastResponse = await fetch(
        `${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
      );

      if (!forecastResponse.ok) {
        this.handleApiError(forecastResponse);
      }

      const forecastData = await forecastResponse.json();

      return this.transformApiData(currentData, forecastData);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error. Please check your connection and try again.');
    }
  }

  static async fetchWeatherByCoordinates(lat: number, lon: number): Promise<WeatherData> {
    try {
      const currentResponse = await fetch(
        `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );

      if (!currentResponse.ok) {
        this.handleApiError(currentResponse);
      }

      const currentData = await currentResponse.json();

      const forecastResponse = await fetch(
        `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );

      if (!forecastResponse.ok) {
        this.handleApiError(forecastResponse);
      }

      const forecastData = await forecastResponse.json();

      return this.transformApiData(currentData, forecastData);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error. Please check your connection and try again.');
    }
  }

  private static transformApiData(currentData: any, forecastData: any): WeatherData {
    // Get daily forecasts (every 24 hours, taking noon data when available)
    const dailyForecasts = forecastData.list
      .filter((_: any, index: number) => index % 8 === 0) // Every 8th item (24 hours)
      .slice(0, 5)
      .map((item: any) => ({
        date: new Date(item.dt * 1000).toLocaleDateString(),
        temp: {
          min: Math.round(item.main.temp_min),
          max: Math.round(item.main.temp_max),
        },
        weather: {
          main: item.weather[0].main,
          description: item.weather[0].description,
          icon: item.weather[0].icon,
        },
        humidity: item.main.humidity,
        wind_speed: Math.round(item.wind.speed * 3.6), // Convert m/s to km/h
      }));

    return {
      location: {
        name: currentData.name,
        country: currentData.sys.country,
        lat: currentData.coord.lat,
        lon: currentData.coord.lon,
      },
      current: {
        temp: Math.round(currentData.main.temp),
        feels_like: Math.round(currentData.main.feels_like),
        humidity: currentData.main.humidity,
        wind_speed: Math.round(currentData.wind.speed * 3.6), // Convert m/s to km/h
        weather: {
          main: currentData.weather[0].main,
          description: currentData.weather[0].description,
          icon: currentData.weather[0].icon,
        },
      },
      forecast: dailyForecasts,
    };
  }

  static getWeatherIconUrl(iconCode: string): string {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  }
}