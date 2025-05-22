import React from 'react';
import { Paper, Typography, Box, Grid } from '@mui/material';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import OpacityIcon from '@mui/icons-material/Opacity';
import AirIcon from '@mui/icons-material/Air';
import CompressIcon from '@mui/icons-material/Compress';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import '../../App.css';

// Helper function for wind direction
const getWindDirection = (deg) => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round((deg % 360) / 45) % 8;
  return directions[index];
};

// Add units prop
const CurrentWeather = ({ weatherData, locationData, units }) => {
  if (!weatherData) return null;

  // Get the correct temperature and wind speed units
  const tempUnit = units === 'metric' ? '°C' : '°F';
  const speedUnit = units === 'metric' ? 'm/s' : 'mph';

  const { main, weather, wind, visibility } = weatherData;
  
  // console.log(visibility);

  return (
    <Box className="current-weather-container">
      <Paper elevation={3} className="weather-main">
        <img 
          src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
          alt={weather.description}
          className="weather-icon"
        />
        <Typography className="temperature">
          {Math.round(main.temp)}{tempUnit}
        </Typography>
        <Typography variant="h6" className="weather-description">
          {weather.description}
        </Typography>
        <Typography>
          Feels like: {Math.round(main.feels_like)}{tempUnit}
        </Typography>
      </Paper>

      <Paper elevation={3} className="weather-details">
        <Typography variant="h6" className="details-title">Weather Details</Typography>
        
        <Box className="weather-metrics-container">
          {/* Temperature */}
          <Box className="weather-metric-item">
            <ThermostatIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="subtitle1">Temperature</Typography>
            <Typography variant="h6">{Math.round(main.temp)}{tempUnit}</Typography>
            <Typography variant="body2" color="text.secondary">
              Feels like: {Math.round(main.feels_like)}{tempUnit}
            </Typography>
          </Box>

          {/* Humidity - Fix: use main.humidity instead of weatherData.humidity */}
          <Box className="weather-metric-item">
            <OpacityIcon sx={{ mr: 1, color: 'info.main' }} />
            <Typography variant="subtitle1">Humidity</Typography>
            <Typography variant="h6">{main.humidity}%</Typography>
            <Typography variant="body2" color="text.secondary">
              {main.humidity < 30 ? 'Low' : main.humidity > 70 ? 'High' : 'Normal'}
            </Typography>
          </Box>

          {/* Wind - Fix: use wind.speed instead of weatherData.wind_speed */}
          <Box className="weather-metric-item">
            <AirIcon sx={{ mr: 1, color: 'secondary.main' }} />
            <Typography variant="subtitle1">Wind</Typography>
            <Typography variant="h6">
              {wind.speed} {speedUnit}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Direction: {getWindDirection(wind.deg)}
            </Typography>
          </Box>

          {/* Pressure - Fix: use main.pressure instead of weatherData.pressure */}
          <Box className="weather-metric-item">
            <CompressIcon sx={{ mr: 1, color: 'warning.main' }} />
            <Typography variant="subtitle1">Pressure</Typography>
            <Typography variant="h6">{main.pressure} hPa</Typography>
            <Typography variant="body2" color="text.secondary">
              {main.pressure < 1000 ? 'Low' : main.pressure > 1020 ? 'High' : 'Normal'}
            </Typography>
          </Box>

          {/* Visibility - Fix: use visibility directly (it was correctly destructured) */}
          <Box className="weather-metric-item">
            <VisibilityIcon sx={{ mr: 1, color: 'success.main' }} />
            <Typography variant="subtitle1">Visibility</Typography>
            <Typography variant="h6">
              {units === 'metric' 
                ? `${(visibility / 1000).toFixed(1)} km` 
                : `${(visibility / 1609).toFixed(1)} mi`}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {visibility >= 10000 ? 'Clear' : visibility >= 5000 ? 'Good' : 'Limited'}
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default CurrentWeather;