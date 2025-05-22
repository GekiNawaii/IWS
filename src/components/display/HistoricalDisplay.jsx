import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Grid, CircularProgress, Alert, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import OpacityIcon from '@mui/icons-material/Opacity';
import AirIcon from '@mui/icons-material/Air';
import '../../App.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Helper function to format date
const formatDate = (date) => {
  const d = new Date(date);
  return d.toLocaleDateString(undefined, { 
    weekday: 'short',
    month: 'short', 
    day: 'numeric'
  });
};

const HistoricalDisplay = ({ locationData, historicalData, units, onSearch }) => {
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState(null);
  const [dataType, setDataType] = useState('temperature');
  const [error, setError] = useState(null);
  
  //Note: Không dùng vì History.jsx không hoạt động
  // Get unit symbols based on selected units
  const tempUnit = units === 'metric' ? '°C' : '°F';
  const speedUnit = units === 'metric' ? 'm/s' : 'mph';
  const precipUnit = units === 'metric' ? 'mm' : 'in';
  
  useEffect(() => {
    if (historicalData && historicalData.list && historicalData.list.length > 0) {
      prepareChartData(historicalData.list);
    }
  }, [historicalData]);

  useEffect(() => {
    if (historicalData) {
      try {
        // For backward compatibility, check if it's the old format or new format
        if (Array.isArray(historicalData)) {
          // New format (array of days)
          prepareChartData(historicalData);
        } else if (historicalData.list) {
          // Old format (has list property)
          prepareChartData(historicalData.list);
        } else {
          setError("Invalid historical data format");
        }
      } catch (err) {
        console.error("Error processing historical data:", err);
        setError("Could not process historical weather data");
      }
    }
  }, [historicalData, units]);
  
  // Convert historical data into chart format
  const prepareChartData = (dataList) => {
    try {
      setLoading(true);
      
      // Check which format we're dealing with
      if (Array.isArray(dataList) && dataList.length > 0 && 'temp' in dataList[0]) {
        // Process data in the new format (array of daily data)
        const labels = dataList.map(day => formatDate(day.date));
        
        const temperatures = dataList.map(day => day.temp.average);
        const minTemps = dataList.map(day => day.temp.min);
        const maxTemps = dataList.map(day => day.temp.max);
        const humidities = dataList.map(day => day.humidity);
        const windSpeeds = dataList.map(day => day.wind.speed);
        
        const dailySummary = dataList.map(day => ({
          date: day.date,
          displayDate: formatDate(day.date),
          icon: day.weather?.icon || "10d",
          description: day.weather?.description || "Historical data",
          avgTemp: day.temp.average,
          minTemp: day.temp.min,
          maxTemp: day.temp.max,
          humidity: day.humidity,
          wind: day.wind.speed
        }));
        
        setChartData({
          labels,
          temperatures,
          minTemps,
          maxTemps,
          humidities,
          windSpeeds,
          dailySummary
        });
      } else {
        // Process data in the old format (list of hourly data)
        // Group by day for better visualization
        const byDay = {};
        
        dataList.forEach(item => {
          const date = new Date(item.dt * 1000);
          const dayKey = date.toISOString().split('T')[0];
          
          if (!byDay[dayKey]) {
            byDay[dayKey] = [];
          }
          
          byDay[dayKey].push({
            time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            temp: item.main.temp,
            humidity: item.main.humidity,
            wind: item.wind.speed,
            description: item.weather[0].description,
            icon: item.weather[0].icon,
            date: date
          });
        });
        
        // Sort days and prepare chart data
        const sortedDays = Object.keys(byDay).sort();
        
        const labels = sortedDays.map(day => formatDate(new Date(day)));
        
        // Calculate daily averages
        const temperatures = sortedDays.map(day => {
          const dayData = byDay[day];
          return dayData.reduce((sum, item) => sum + item.temp, 0) / dayData.length;
        });
        
        const humidities = sortedDays.map(day => {
          const dayData = byDay[day];
          return dayData.reduce((sum, item) => sum + item.humidity, 0) / dayData.length;
        });
        
        const windSpeeds = sortedDays.map(day => {
          const dayData = byDay[day];
          return dayData.reduce((sum, item) => sum + item.wind, 0) / dayData.length;
        });
        
        // Calculate daily min/max
        const minTemps = sortedDays.map(day => {
          const dayData = byDay[day];
          return Math.min(...dayData.map(item => item.temp));
        });
        
        const maxTemps = sortedDays.map(day => {
          const dayData = byDay[day];
          return Math.max(...dayData.map(item => item.temp));
        });
        
        // Get daily summary information
        const dailySummary = sortedDays.map(day => {
          const dayData = byDay[day];
          
          // Find most common weather condition
          const conditions = {};
          dayData.forEach(item => {
            conditions[item.description] = (conditions[item.description] || 0) + 1;
          });
          
          let mostCommonDesc = '';
          let maxCount = 0;
          Object.keys(conditions).forEach(desc => {
            if (conditions[desc] > maxCount) {
              maxCount = conditions[desc];
              mostCommonDesc = desc;
            }
          });
          
          // Find most common icon
          const icons = {};
          dayData.forEach(item => {
            icons[item.icon] = (icons[item.icon] || 0) + 1;
          });
          
          let mostCommonIcon = '';
          maxCount = 0;
          Object.keys(icons).forEach(icon => {
            if (icons[icon] > maxCount) {
              maxCount = icons[icon];
              mostCommonIcon = icon;
            }
          });
          
          return {
            date: day,
            displayDate: formatDate(day),
            icon: mostCommonIcon,
            description: mostCommonDesc,
            avgTemp: temperatures[sortedDays.indexOf(day)],
            minTemp: minTemps[sortedDays.indexOf(day)],
            maxTemp: maxTemps[sortedDays.indexOf(day)],
            humidity: humidities[sortedDays.indexOf(day)],
            wind: windSpeeds[sortedDays.indexOf(day)]
          };
        });
        
        setChartData({
          labels,
          temperatures,
          minTemps,
          maxTemps,
          humidities,
          windSpeeds,
          dailySummary
        });
      }
      
      setError(null);
    } catch (err) {
      console.error("Error processing historical data:", err);
      setError("Could not process historical weather data");
    } finally {
      setLoading(false);
    }
  };
  
  // Handle data type change
  const handleDataTypeChange = (event, newValue) => {
    if (newValue !== null) {
      setDataType(newValue);
    }
  };
  
  // Create chart configuration
  const createChartConfig = () => {
    if (!chartData) return null;
    
    let datasets = [];
    let yAxisLabel = '';
    
    if (dataType === 'temperature') {
      datasets = [
        {
          label: `Average Temperature (${tempUnit})`,
          data: chartData.temperatures,
          borderColor: 'rgba(255, 99, 132, 1)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          tension: 0.3
        },
        {
          label: `Min Temperature (${tempUnit})`,
          data: chartData.minTemps,
          borderColor: 'rgba(54, 162, 235, 1)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderDash: [5, 5],
          tension: 0.3
        },
        {
          label: `Max Temperature (${tempUnit})`,
          data: chartData.maxTemps,
          borderColor: 'rgba(255, 159, 64, 1)',
          backgroundColor: 'rgba(255, 159, 64, 0.2)',
          borderDash: [5, 5],
          tension: 0.3
        }
      ];
      yAxisLabel = `Temperature (${tempUnit})`;
    } else if (dataType === 'humidity') {
      datasets = [
        {
          label: 'Average Humidity (%)',
          data: chartData.humidities,
          borderColor: 'rgba(75, 192, 192, 1)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.3
        }
      ];
      yAxisLabel = 'Humidity (%)';
    } else if (dataType === 'wind') {
      datasets = [
        {
          label: `Average Wind Speed (${speedUnit})`,
          data: chartData.windSpeeds,
          borderColor: 'rgba(153, 102, 255, 1)',
          backgroundColor: 'rgba(153, 102, 255, 0.2)',
          tension: 0.3
        }
      ];
      yAxisLabel = `Wind Speed (${speedUnit})`;
    }
    
    return {
      labels: chartData.labels,
      datasets
    };
  };
  
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: dataType === 'temperature' ? false : true,
        title: {
          display: true,
          text: dataType === 'temperature' ? `Temperature (${tempUnit})` : 
                dataType === 'humidity' ? 'Humidity (%)' : 
                `Wind Speed (${speedUnit})`
        }
      },
      x: {
        title: {
          display: true,
          text: 'Date'
        }
      }
    },
    plugins: {
      title: {
        display: true,
        text: `Historical ${dataType.charAt(0).toUpperCase() + dataType.slice(1)} Data`
      },
      legend: {
        position: 'top',
      },
    }
  };
  
  if (!locationData) {
    return (
      <Alert severity="info" className="error-alert">
        Please search for a location to view historical weather data.
      </Alert>
    );
  }
  
  if (loading || (!chartData && !error)) {
    return (
      <Box className="loading-container">
        <CircularProgress />
      </Box>
    );
  }
  
  if (error) {
    return (
      <Alert severity="error" className="error-alert">
        {error}
      </Alert>
    );
  }
  
  if (!historicalData || !historicalData.list || historicalData.list.length === 0) {
    return (
      <Alert severity="info" className="error-alert">
        No historical weather data available for this location.
      </Alert>
    );
  }
  
  return (
    <div className="historical-container">
      <Typography variant="h6">
        Historical Weather for {locationData.name}, {locationData.country}
      </Typography>
      <Typography variant="body2" color="textSecondary">
        Data shown for the past 5 days
      </Typography>
      
      <Paper className="metrics-toggle">
        <ToggleButtonGroup
          value={dataType}
          exclusive
          onChange={handleDataTypeChange}
          aria-label="data type"
          size="small"
        >
          <ToggleButton value="temperature" aria-label="temperature">
            <ThermostatIcon sx={{ mr: 1 }} />
            Temperature
          </ToggleButton>
          <ToggleButton value="humidity" aria-label="humidity">
            <OpacityIcon sx={{ mr: 1 }} />
            Humidity
          </ToggleButton>
          <ToggleButton value="wind" aria-label="wind">
            <AirIcon sx={{ mr: 1 }} />
            Wind
          </ToggleButton>
        </ToggleButtonGroup>
      </Paper>
      
      <Paper>
        <div className="chart-container">
          {chartData && (
            <Line data={createChartConfig()} options={chartOptions} />
          )}
        </div>
      </Paper>
      
      <Typography variant="h6">Daily Weather Summary</Typography>
      
      <Grid container spacing={2} className="daily-summary">
        {chartData && chartData.dailySummary.map((day) => (
          <Grid item xs={12} sm={6} md={4} key={day.date}>
            <Paper className="summary-card">
              <div className="summary-header">
                <img 
                  src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`} 
                  alt={day.description}
                  className="summary-icon"
                />
                <Box>
                  <Typography variant="subtitle1" fontWeight="500">
                    {day.displayDate}
                  </Typography>
                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                    {day.description}
                  </Typography>
                </Box>
              </div>
              
              <Grid container className="summary-details">
                <Box className="summary-item">
                  <Typography className="summary-label">Temperature</Typography>
                  <Typography className="summary-value">
                    {Math.round(day.avgTemp)}{tempUnit} (avg)
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {Math.round(day.minTemp)}{tempUnit} - {Math.round(day.maxTemp)}{tempUnit}
                  </Typography>
                </Box>
                
                <Box className="summary-item">
                  <Typography className="summary-label">Humidity</Typography>
                  <Typography className="summary-value">
                    {Math.round(day.humidity)}%
                  </Typography>
                </Box>
                
                <Box className="summary-item">
                  <Typography className="summary-label">Wind</Typography>
                  <Typography className="summary-value">
                    {day.wind.toFixed(1)} {speedUnit}
                  </Typography>
                </Box>
              </Grid>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </div>
  );
};

export default HistoricalDisplay;