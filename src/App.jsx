import React, { useState, useEffect, useMemo } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { 
  CssBaseline, Container, Box, Tabs, Tab, Typography, 
  CircularProgress, Alert, TextField, Button, Paper,
  useMediaQuery, IconButton, Menu, MenuItem, Divider,
  Switch, FormControlLabel
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import SettingsIcon from '@mui/icons-material/Settings';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import TranslateIcon from '@mui/icons-material/Translate';
import ThermostatIcon from '@mui/icons-material/Thermostat';

import Location from './components/api/Location';
import Weather from './components/api/Weather';
import Forecast from './components/api/Forecast';
import Header from './components/display/Header';
import CurrentWeather from './components/display/CurrentWeather';
import ForecastBox from './components/display/ForecastBox';
import './App.css';


// Import background images - using dynamic imports for better error handling
const importImage = (path) => {
  try {
    return new URL(`./assets/backgrounds/${path}`, import.meta.url).href;
  } catch (error) {
    console.error(`Failed to load image: ${path}`, error);
    return ''; // Return empty string if image fails to load
  }
};

// Import all available background images
const clearImg = importImage('clear.png');
const cloudyImg = importImage('cloudy.jpg');
const hailImg = importImage('hail.png');
const heavyCloudImg = importImage('heavy-cloud.png');
const heavyRainImg = importImage('heavy-rain.png');
const lightCloudImg = importImage('light-cloud.png');
const lightRainImg = importImage('light-rain.png');
const showersImg = importImage('showers.png');
const sleetImg = importImage('sleet.png');
const snowImg = importImage('snow.png');
const thunderImg = importImage('thunder.png');

// Weather condition to background mapping
const weatherBackgrounds = {
  // Clear sky
  '01d': clearImg,    // day
  '01n': clearImg,    // night
  
  // Few clouds
  '02d': lightCloudImg,
  '02n': lightCloudImg,
  
  // Scattered clouds
  '03d': cloudyImg,
  '03n': cloudyImg,
  
  // Broken clouds
  '04d': heavyCloudImg,
  '04n': heavyCloudImg,
  
  // Shower rain
  '09d': showersImg,
  '09n': showersImg,
  
  // Rain
  '10d': lightRainImg,
  '10n': heavyRainImg,
  
  // Thunderstorm
  '11d': thunderImg,
  '11n': thunderImg,
  
  // Snow
  '13d': snowImg,
  '13n': snowImg,
  
  // Sleet/freezing rain
  '12d': sleetImg,
  '12n': sleetImg,
  
  // Hail
  '14d': hailImg,
  '14n': hailImg,
  
  // Mist/fog
  '50d': heavyCloudImg,
  '50n': heavyCloudImg,
  
  // Default
  'default': clearImg
};

// Log available backgrounds to debug any loading issues
console.log('Weather backgrounds loaded:', Object.fromEntries(
  Object.entries(weatherBackgrounds).map(([key, url]) => [key, !!url])
));

// TabPanel component
function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`weather-tabpanel-${index}`}
      aria-labelledby={`weather-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box className="tab-panel" sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center',
          width: '100%' 
        }}>
          {children}
        </Box>
      )}
    </div>
  );
}

export default function App() {
  const [cityName, setCityName] = useState('');
  const [currentTab, setCurrentTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [locationData, setLocationData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [lastSearched, setLastSearched] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const [backgroundImage, setBackgroundImage] = useState(weatherBackgrounds.default);
  
  // Settings state
  const [units, setUnits] = useState('metric'); // 'metric' for Celsius, 'imperial' for Fahrenheit
  const [language, setLanguage] = useState('en'); // 'en', 'es', 'fr', etc.
  const [darkMode, setDarkMode] = useState(false);
  const [settingsAnchorEl, setSettingsAnchorEl] = useState(null);
  
  // Now create the theme AFTER darkMode state is defined
  // Use useMemo to only recreate the theme when darkMode changes
  const theme = useMemo(() => createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: darkMode ? '#90caf9' : '#2196f3',
      },
      secondary: {
        main: darkMode ? '#ffb74d' : '#ff9800',
      },
      background: {
        default: darkMode ? '#121212' : '#f5f5f5',
        paper: darkMode ? '#1e1e1e' : '#ffffff',
      },
    },
    typography: {
      fontFamily: "'Roboto', 'Arial', sans-serif",
    },
  }), [darkMode]); // Only recreate when darkMode changes
  
  //responsive 
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Update background when weather data changes
  useEffect(() => {
    if (weatherData && weatherData.weather && weatherData.weather.icon) {
      const weatherIcon = weatherData.weather.icon;
      const newBackground = weatherBackgrounds[weatherIcon] || weatherBackgrounds.default;
      setBackgroundImage(newBackground);
    }
  }, [weatherData]);

  // Split the useEffect hooks to ensure proper sequencing
  // First useEffect to load user settings from localStorage - run FIRST
  useEffect(() => {
    // Load units and other settings from localStorage first
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode !== null) {
      setDarkMode(JSON.parse(savedDarkMode));
    } else {
      const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setDarkMode(prefersDarkMode);
    }
    
    // Load units setting with explicit fallback to 'metric'
    const savedUnits = localStorage.getItem('units');
    if (savedUnits) {
      setUnits(savedUnits);
    } else {
      setUnits('metric'); // Ensure Celsius is the default
      localStorage.setItem('units', 'metric'); // Save to localStorage
    }
    
    // Load language setting
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage) {
      setLanguage(savedLanguage);
    }
  }, []);

  // Second useEffect to handle the initial search - runs AFTER settings are loaded
  useEffect(() => {
    // Load recent searches
    const savedSearches = localStorage.getItem('recentSearches');
    if (savedSearches) {
      setRecentSearches(JSON.parse(savedSearches));
    }
    
    // Load last search if available - do this AFTER units are set
    const lastCity = localStorage.getItem('lastCity');
    if (lastCity) {
      setCityName(lastCity);
      // This will use the units value that was just loaded from localStorage
      handleSearch(lastCity);
    }
  }, [units]); // Add units as a dependency so this runs after units is set

  // Save recent searches to localStorage when they change
  useEffect(() => {
    if (recentSearches.length > 0) {
      localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    }
  }, [recentSearches]);

  //tab changes handling
  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
    
    //load data for selected tab
    if (locationData) {
      if (newValue === 0 && !weatherData) {
        loadWeatherData(locationData.lat, locationData.lon);
      } else if (newValue === 1 && !forecastData) {
        loadForecastData(locationData.lat, locationData.lon);
      }
    }
  };

  // load weather data
  const loadWeatherData = async (lat, lon, unitsOverride = null) => {
    try {
      setLoading(true);
      setError(null);
      // Use the override value if provided, otherwise use state
      const unitsToUse = unitsOverride !== null ? unitsOverride : units;
      const weather = await Weather.getCurrentWeather(lat, lon, unitsToUse);
      setWeatherData(weather);
      
      // Update background
      if (weather && weather.weather && weather.weather.icon) {
        const weatherIcon = weather.weather.icon;
        const newBackground = getBackgroundUrl(weatherIcon);
      }
    } catch (err) {
      console.error('Error loading weather data:', err);
      setError(err.message || 'Failed to load current weather');
    } finally {
      setLoading(false);
    }
  };

  // load forecast data
  const loadForecastData = async (lat, lon, unitsOverride = null) => {
    try {
      setLoading(true);
      setError(null);
      // Use the override value if provided, otherwise use state
      const unitsToUse = unitsOverride !== null ? unitsOverride : units;
      const forecast = await Forecast.getForecast(lat, lon, unitsToUse);
      setForecastData(forecast);
    } catch (err) {
      console.error('Error loading forecast data:', err);
      setError(err.message || 'Failed to load forecast data');
    } finally {
      setLoading(false);
    }
  };

  // Use geolocation to get weather for user's current location
  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      setError(null);
      
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            // Get location data first to ensure we have city name
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            // Explicitly pass the current units setting
            const weather = await Weather.getCurrentWeather(lat, lon, units);
            
            // Set location data
            setLocationData({
              name: weather.city,
              country: weather.country,
              lat,
              lon
            });
            
            // Set weather data
            setWeatherData(weather);
            
            // Set last searched for display
            setLastSearched(`Your Location (${weather.city})`);
            setCityName(weather.city);
            
            // Load data for the current tab
            if (currentTab === 1) {
              await loadForecastData(lat, lon);
            }
          } catch (err) {
            console.error('Error getting weather for current location:', err);
            setError('Could not get weather for your current location. Please try searching for a city instead.');
          } finally {
            setLoading(false);
          }
        },
        (err) => {
          console.error('Geolocation error:', err);
          setError('Location access denied. Please enter a city name manually.');
          setLoading(false);
        }
      );
    } else {
      setError('Geolocation is not supported by your browser. Please enter a city name manually.');
    }
  };

  // Search 
  const handleSearch = async (city = cityName) => {
    if (!city.trim()) {
      setError('Please enter a city name');
      return;
    }
    
    setLoading(true);
    setError(null);
    setLastSearched(city);
    
    // Reset previous data
    if (currentTab === 0) setWeatherData(null);
    else if (currentTab === 1) setForecastData(null);
    
    // Save the city name to localStorage for next visit
    localStorage.setItem('lastCity', city);
    
    // Add to recent searches (avoiding duplicates)
    if (!recentSearches.includes(city)) {
      const newSearches = [city, ...recentSearches.slice(0, 4)];
      setRecentSearches(newSearches);
    }
    
    try {
      // Get location data first
      const location = await Location.getLocationByCity(city);
      setLocationData(location);
      
      // What data to fetch depends on the active tab
      if (currentTab === 0) {
        await loadWeatherData(location.lat, location.lon);
      } else if (currentTab === 1) {
        await loadForecastData(location.lat, location.lon);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message || 'Error fetching weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Enter key press in search input
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };
  
  // Allow clicking on a recent search
  const handleRecentSearch = (city) => {
    setCityName(city);
    handleSearch(city);
  };

  // Add this function in your App component
  const getBackgroundUrl = (weatherIcon) => {
    if (!weatherIcon) return `url(${weatherBackgrounds.default})`;
    
    // Try to get the exact match first
    let bgImage = weatherBackgrounds[weatherIcon];
    
    // If no exact match, try to match the general weather condition
    if (!bgImage) {
      const weatherCode = weatherIcon.substring(0, 2);
      const timeOfDay = weatherIcon.charAt(2);
      
      // Map similar weather conditions
      switch (weatherCode) {
        case '01': // clear
          bgImage = clearImg;
          break;
        case '02': // few clouds
        case '03': // scattered clouds
          bgImage = lightCloudImg;
          break;
        case '04': // broken clouds
          bgImage = heavyCloudImg;
          break;
        case '09': // shower rain
          bgImage = showersImg;
          break;
        case '10': // rain
          bgImage = lightRainImg;
          break;
        case '11': // thunderstorm
          bgImage = thunderImg;
          break;
        case '13': // snow
          bgImage = snowImg;
          break;
        case '50': // mist
          bgImage = heavyCloudImg;
          break;
        default:
          bgImage = weatherBackgrounds.default;
      }
    }
    
    // If still no valid image, use default
    if (!bgImage) {
      console.warn(`No valid background for ${weatherIcon}, using default`);
      bgImage = weatherBackgrounds.default;
    }
    
    return `url(${bgImage})`;
  };

  // Settings menu handlers
  const handleSettingsClick = (event) => {
    setSettingsAnchorEl(event.currentTarget);
  };

  const handleSettingsClose = () => {
    setSettingsAnchorEl(null);
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  const changeUnits = (newUnits) => {
    setUnits(newUnits);
    localStorage.setItem('units', newUnits);
    
    // Pass the new units value directly to the API calls
    if (locationData) {
      loadWeatherData(locationData.lat, locationData.lon, newUnits);
      if (forecastData) loadForecastData(locationData.lat, locationData.lon, newUnits);
    }
    
    handleSettingsClose();
  };

  const changeLanguage = (newLanguage) => {
    setLanguage(newLanguage);
    localStorage.setItem('language', newLanguage);
    handleSettingsClose();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box 
        className={`app-container ${darkMode ? 'dark-mode' : ''}`}
        style={{ backgroundImage: getBackgroundUrl(weatherData?.weather?.icon) }}
      >
        <Box className="background-overlay"></Box>
        <Box className="content-container">
          <Header onSettingsClick={handleSettingsClick} darkMode={darkMode} />
          
          <Container maxWidth="lg" sx={{ mt: 2, mb: 4, pt: 2 }}>
            <Paper elevation={3} className="search-card">
              <Box className={`search-container ${isMobile ? 'search-container-mobile' : ''}`}>
                <TextField
                  fullWidth
                  variant="outlined"
                  label="Enter city name"
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  onKeyPress={handleKeyPress}
                  sx={{ flexGrow: 1 }}
                />
                <Button 
                  variant="contained" 
                  startIcon={<SearchIcon />}
                  onClick={() => handleSearch()}
                  disabled={loading || !cityName.trim()}
                  className={`search-button ${isMobile ? 'search-button-mobile' : ''}`}
                >
                  Search
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<LocationOnIcon />}
                  onClick={handleGetCurrentLocation}
                  disabled={loading}
                  className={`location-button ${isMobile ? 'search-button-mobile' : ''}`}
                  sx={{
                    height: isMobile ? 'auto' : '56px',
                    whiteSpace: isMobile ? 'normal' : 'nowrap',
                    padding: isMobile ? '8px 16px' : '6px 16px',
                    lineHeight: isMobile ? '1.2' : 'inherit'
                  }}
                >
                  {isMobile ? "My Location" : "Use My Location"}
                </Button>
              </Box>
              
              {recentSearches.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Recent searches:
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
                    {recentSearches.map((city, index) => (
                      <Button 
                        key={index} 
                        size="small" 
                        variant="text"
                        onClick={() => handleRecentSearch(city)}
                      >
                        {city}
                      </Button>
                    ))}
                  </Box>
                </Box>
              )}
            </Paper>
            
            {error && (
              <Alert severity="error" className="error-alert">
                {error}
              </Alert>
            )}
            
            {loading && (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            )}
            
            {!loading && lastSearched && (
              <Typography variant="h5" className="location-heading">
                Weather Information for {lastSearched}
              </Typography>
            )}
            
            <Box sx={{ width: '100%' }}>
              <Paper className="tabs-container">
                <Tabs 
                  value={currentTab} 
                  onChange={handleTabChange} 
                  aria-label="weather tabs"
                  variant={isMobile ? "fullWidth" : "standard"}
                  centered={!isMobile}
                >
                  <Tab icon={<WbSunnyIcon />} label="Current Weather" iconPosition="start" />
                  <Tab icon={<CalendarMonthIcon />} label="5-Day Forecast" iconPosition="start" />
                </Tabs>
              </Paper>
              
              <Paper className="content-paper" sx={{ 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center'
              }}>
                <TabPanel value={currentTab} index={0} sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  {!loading && weatherData && locationData && (
                    <CurrentWeather 
                      weatherData={weatherData} 
                      locationData={locationData}
                      units={units}
                      sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }} 
                    />
                  )}
                  {!weatherData && !loading && locationData && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                      <CircularProgress />
                    </Box>
                  )}
                </TabPanel>
                
                <TabPanel value={currentTab} index={1} sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  {!loading && locationData && (
                    <ForecastBox 
                      locationData={locationData}
                      onSearch={handleSearch}
                      forecastData={forecastData}
                      units={units}
                      sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                    />
                  )}
                  {!forecastData && !loading && currentTab === 1 && locationData && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                      <CircularProgress />
                    </Box>
                  )}
                </TabPanel>
              </Paper>
            </Box>
          </Container>
          <Box component="footer" className="app-footer">
            <Typography variant="body2" color="white" align="center">
              Weather App - Created with React
            </Typography>
            <Typography variant="body2" color="white" align="center">
              Data provided by OpenWeatherMap
            </Typography>
          </Box>
        </Box>
      </Box>
      {/* Settings Menu */}
      <Menu
        anchorEl={settingsAnchorEl}
        open={Boolean(settingsAnchorEl)}
        onClose={handleSettingsClose}
        PaperProps={{
          elevation: 3,
          sx: {
            minWidth: 250,
            maxWidth: '90vw'
          }
        }}
      >
        <MenuItem>
          <FormControlLabel
            control={
              <Switch 
                checked={darkMode}
                onChange={toggleDarkMode}
                color="primary"
              />
            }
            label={
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {darkMode ? <Brightness4Icon sx={{ mr: 1 }} /> : <Brightness7Icon sx={{ mr: 1 }} />}
                {darkMode ? "Dark Mode" : "Light Mode"}
              </Box>
            }
          />
        </MenuItem>
        
        <Divider />
        
        <MenuItem disabled>
          <ThermostatIcon sx={{ mr: 1 }} /> Units
        </MenuItem>
        <MenuItem 
          onClick={() => changeUnits('imperial')}
          selected={units === 'imperial'}
        >
          <Box sx={{ ml: 2 }}>Imperial (°F, mph)</Box>
        </MenuItem>
        <MenuItem 
          onClick={() => changeUnits('metric')}
          selected={units === 'metric'}
        >
          <Box sx={{ ml: 2 }}>Metric (°C, m/s)</Box>
        </MenuItem>
        
        <Divider />
        
        <MenuItem disabled>
          <TranslateIcon sx={{ mr: 1 }} /> Language
        </MenuItem>
        <MenuItem 
          onClick={() => changeLanguage('en')}
          selected={language === 'en'}
        >
          <Box sx={{ ml: 2 }}>English</Box>
        </MenuItem>
        <MenuItem 
          onClick={() => changeLanguage('es')}
          selected={language === 'es'}
        >
          <Box sx={{ ml: 2 }}>Español</Box>
        </MenuItem>
        <MenuItem 
          onClick={() => changeLanguage('fr')}
          selected={language === 'fr'}
        >
          <Box sx={{ ml: 2 }}>Français</Box>
        </MenuItem>
        <MenuItem 
          onClick={() => changeLanguage('vi')}
          selected={language === 'vi'}
        >
          <Box sx={{ ml: 2 }}>Tiếng Việt</Box>
        </MenuItem>
      </Menu>
    </ThemeProvider>
  );
}