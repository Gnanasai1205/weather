
import express from 'express';
import cors from 'cors';
import {
  createWeatherQuery,
  getWeatherQueries,
  updateWeatherQuery,
  deleteWeatherQuery
} from './weatherController.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Weather backend running');
});

// CRUD routes
app.post('/weather', createWeatherQuery); // CREATE
app.get('/weather', getWeatherQueries);   // READ
app.put('/weather/:id', updateWeatherQuery); // UPDATE
app.delete('/weather/:id', deleteWeatherQuery); // DELETE

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
