// Helper functions for units display
export const getUnitSymbols = (units) => {
  return {
    temp: units === 'metric' ? '°C' : '°F',
    speed: units === 'metric' ? 'm/s' : 'mph',
    pressure: 'hPa',
    distance: units === 'metric' ? 'km' : 'mi',
    precipitation: units === 'metric' ? 'mm' : 'in'
  };
};

// Format temperature with correct units
export const formatTemp = (temp, units) => {
  const symbol = units === 'metric' ? '°C' : '°F';
  return `${Math.round(temp)}${symbol}`;
};

// Format wind speed with correct units
export const formatSpeed = (speed, units) => {
  const symbol = units === 'metric' ? 'm/s' : 'mph';
  return `${speed.toFixed(1)} ${symbol}`;
};