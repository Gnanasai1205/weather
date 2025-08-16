import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

// Helper: Validate date range
function isValidDateRange(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  return startDate < endDate && startDate >= new Date('1900-01-01');
}


// Helper: Validate location using weather API (fuzzy match)
const apiKey = 'edd337922b56530647448ed135f1ab57';
async function validateLocation(location) {
  const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(location)}&limit=1&appid=${apiKey}`;
  const res = await axios.get(url);
  return res.data && res.data.length > 0 ? res.data[0] : null;
}

// Helper: Fetch temperature data for location and date range
async function fetchTemperature(location, startDate, endDate) {
  // Use forecast API (returns 3-hourly forecast for 5 days)
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(location)}&appid=${apiKey}&units=metric`;
  const res = await axios.get(url);
  const list = res.data.list;
  const start = new Date(startDate);
  const end = new Date(endDate);
  // Filter forecasts within date range
  const temps = list.filter(item => {
    const dt = new Date(item.dt * 1000);
    return dt >= start && dt <= end;
  }).map(item => item.main.temp);
  // Return average temperature in range
  if (temps.length === 0) return null;
  return temps.reduce((a, b) => a + b, 0) / temps.length;
}

export async function createWeatherQuery(req, res) {
  const { location, startDate, endDate } = req.body;
  if (!isValidDateRange(startDate, endDate)) {
    return res.status(400).json({ error: 'Invalid date range.' });
  }
  const loc = await validateLocation(location);
  if (!loc) {
    return res.status(400).json({ error: 'Location not found.' });
  }
  // Fetch temperature for the date range
  const temperature = await fetchTemperature(location, startDate, endDate);
  if (temperature === null) {
    return res.status(404).json({ error: 'No temperature data available for the specified date range.' });
  }
  const weatherQuery = await prisma.weatherQuery.create({
    data: { location: loc.name || location, startDate: new Date(startDate), endDate: new Date(endDate), temperature }
  });
  res.json(weatherQuery);
}

export async function getWeatherQueries(req, res) {
  const queries = await prisma.weatherQuery.findMany();
  res.json(queries);
}

export async function updateWeatherQuery(req, res) {
  const { id } = req.params;
  const { location, startDate, endDate, temperature } = req.body;
  if (startDate && endDate && !isValidDateRange(startDate, endDate)) {
    return res.status(400).json({ error: 'Invalid date range.' });
  }
  let loc = null;
  if (location) {
    loc = await validateLocation(location);
    if (!loc) {
      return res.status(400).json({ error: 'Location not found.' });
    }
  }
  const updated = await prisma.weatherQuery.update({
    where: { id: Number(id) },
    data: {
      location: loc ? loc.name || location : undefined,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      temperature
    }
  });
  res.json(updated);
}

export async function deleteWeatherQuery(req, res) {
  const { id } = req.params;
  await prisma.weatherQuery.delete({ where: { id: Number(id) } });
  res.json({ success: true });
}
