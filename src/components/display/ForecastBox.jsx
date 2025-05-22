import React from 'react';
import { Paper, Typography, Box, CircularProgress } from '@mui/material';
import '../../App.css';

const ForecastBox = ({ forecastData, locationData, units }) => {
  if (!forecastData || !forecastData.list) {
    return (<Box className="loading-container"><CircularProgress /></Box>);
  }

  // Get the correct temperature unit symbol
  const tempUnit = units === 'metric' ? '°C' : '°F';

  // Group forecast data by day
  const groupedByDay = forecastData.list.reduce((days, item) => {
    if (!item || !item.dt) {
      return days;
    }
    const date = new Date(item.dt * 1000);
    const dayKey = date.toISOString().split('T')[0];
    if (!days[dayKey]) {
      days[dayKey] = [];
    }
    days[dayKey].push(item);
    return days;
  }, {}); // Add empty object as initial value


  //format day name
  const formatDayName = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString({ weekday: 'long'});
    }
  };

  //temperature
  const getSafeTemp = (item) => {
    return Math.round(item.main.temp);
  };
  
  //weather icon
  const getWeatherIcon = (item) => {
      return item.weather.icon;
  };
  
  //weather description
  const getWeatherDescription = (item) => {
      return item.weather.description;
  };

  return (
    <div className="forecast-container">
      <Typography variant="h6" className="forecast-title">
        5-Day Forecast for {locationData ? locationData.name : 'Loading...'}, 
        {locationData ? locationData.country : ''}
      </Typography>
      
      {Object.keys(groupedByDay).map((day) => {
        // Calculate min & max temperatures for the day
        const temps = groupedByDay[day]
          .filter(item => item && item.main && item.main.temp !== undefined)
          .map(item => item.main.temp);
        
        const minTemp = temps.length > 0 ? Math.round(Math.min(...temps)) : 'N/A';
        const maxTemp = temps.length > 0 ? Math.round(Math.max(...temps)) : 'N/A';
        
        return (
          <Paper key={day} elevation={2} className="forecast-day">
            <div className="day-header">
              <Typography className="day-date">
                {formatDayName(day)} ({new Date(day).toLocaleDateString()})
              </Typography>
              <Typography className="day-temp-range">
                {minTemp}{tempUnit} - {maxTemp}{tempUnit}
              </Typography>
            </div>
            
            <div className="hourly-forecast">
              {groupedByDay[day].map((item, index) => {
                
                const itemDate = new Date(item.dt * 1000);
                const weatherIcon = getWeatherIcon(item);
                const weatherDesc = getWeatherDescription(item);
                
                return (
                  <div key={index} className="hourly-item">
                    <Typography className="hour-time">
                      {itemDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                    <img 
                      src={`https://openweathermap.org/img/wn/${weatherIcon}@2x.png`}
                      alt={weatherDesc}
                      className="hour-icon"
                    />
                    <Typography className="hour-temp">
                      {getSafeTemp(item)}{tempUnit}
                    </Typography>
                    <Typography className="hour-description">
                      {weatherDesc}
                    </Typography>
                  </div>
                );
              })}
            </div>
          </Paper>
        );
      })}
    </div>
  );
};

export default ForecastBox;