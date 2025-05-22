import { makeAPIRequest, BASE_URLS, createAxiosInstance } from './API_Service';

const forecastAPI = createAxiosInstance(BASE_URLS.WEATHER_FORECAST); // Same base URL, different endpoint

// Maximum available forecast: 5 days
const Forecast = {
  /**
   * @param {number} lat
   * @param {number} lon 
   * @param {string} units 
   * @returns {Promise<Object>} - return forecast data ò the next 5 days in hours stamp
   */
  getForecast: async (lat, lon, units = 'metric') => {
    if (lat === undefined || lon === undefined) {
      throw new Error('Latitude and longitude are required');
    }
    
    const fetchForecast = async (apiKey) => {
      return await forecastAPI.get('/forecast', {
        params: {
          lat,
          lon,
          units,
          appid: apiKey
        }
      });
    };
    
    const response = await makeAPIRequest(fetchForecast);
    
    if (response.data && response.data.list) {
      const forecastList = response.data.list.map(item => ({
        dt: item.dt, // timestamp
        date: new Date(item.dt * 1000).toLocaleDateString(),
        time: new Date(item.dt * 1000).toLocaleTimeString(),
        main: {
          temp: item.main.temp,
          feels_like: item.main.feels_like,
          temp_min: item.main.temp_min,
          temp_max: item.main.temp_max,
          pressure: item.main.pressure,
          humidity: item.main.humidity
        },
        weather: {
          description: item.weather[0].description,
          icon: item.weather[0].icon,
          id: item.weather[0].id,
          main: item.weather[0].main
        },
        clouds: item.clouds.all,
        wind: {
          speed: item.wind.speed,
          deg: item.wind.deg
        },
        pop: item.pop // xác suất xảy ra mưa
      }));
      
      return {
        city: {
          id: response.data.city.id,
          name: response.data.city.name,
          country: response.data.city.country,
          timezone: response.data.city.timezone,
          sunrise: response.data.city.sunrise,
          sunset: response.data.city.sunset
        },
        list: forecastList
      };
    }
    
    throw new Error('Forecast data not available');
  },
  
  /**
   * @param {number} lat
   * @param {number} lon
   * @param {string} units - Units (metric, imperial)
   * @returns {Promise<Array>} - return the daily forecast data in days stamp
   */
  getDailyForecast: async (lat, lon, units = 'metric') => {
    const forecast = await Forecast.getForecast(lat, lon, units);
    const dailyForecasts = {};
    
    forecast.list.forEach(item => {
      const date = item.date;
      
      if (!dailyForecasts[date]) {
        dailyForecasts[date] = {
          date,
          temps: [],
          icons: [],
          descriptions: []
        };
      }
      
      dailyForecasts[date].temps.push(item.main.temp);
      dailyForecasts[date].icons.push(item.weather.icon);
      dailyForecasts[date].descriptions.push(item.weather.description);
    });
    
    return Object.values(dailyForecasts).map(day => {
      const mostFrequentIcon = day.icons.sort((a, b) => 
        day.icons.filter(i => i === a).length - day.icons.filter(i => i === b).length
      ).pop();
      
      const mostFrequentDescription = day.descriptions.sort((a, b) =>
        day.descriptions.filter(d => d === a).length - day.descriptions.filter(d => d === b).length
      ).pop();
      
      return {
        date: day.date,
        avgTemp: day.temps.reduce((sum, temp) => sum + temp, 0) / day.temps.length,
        minTemp: Math.min(...day.temps),
        maxTemp: Math.max(...day.temps),
        icon: mostFrequentIcon,
        description: mostFrequentDescription
      };
    });
  }
};

export default Forecast;