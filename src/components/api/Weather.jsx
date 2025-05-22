import { makeAPIRequest, BASE_URLS, createAxiosInstance } from './API_Service';

const weatherAPI = createAxiosInstance(BASE_URLS.WEATHER_FORECAST);

const Weather = {
  /**
   * @param {number} lat 
   * @param {number} lon 
   * @param {string} units - Units (use metric, imperial, standard, applied for all others)
   * @returns {Promise<Object>} - return weather data
   */
  getCurrentWeather: async (lat, lon, units = 'metric') => {
    if (lat === undefined || lon === undefined) {
      throw new Error('Location services not available at the moment, please try again');
    }
    
    const fetchWeather = async (apiKey) => {
      return await weatherAPI.get('/weather', {
        params: {
          lat,
          lon,
          units,
          appid: apiKey
        }
      });
    };
    
    const response = await makeAPIRequest(fetchWeather);
    
    if (response.data && response.data.main) {
      // Format lại cho dễ nuốt
      return {
        city: response.data.name,
        country: response.data.sys.country,
        weather: {
          description: response.data.weather[0].description,
          icon: response.data.weather[0].icon,
          id: response.data.weather[0].id,
          main: response.data.weather[0].main
        },
        main: { // 1 div
          temp: response.data.main.temp,
          feels_like: response.data.main.feels_like,
          temp_min: response.data.main.temp_min,
          temp_max: response.data.main.temp_max,
          pressure: response.data.main.pressure,
          humidity: response.data.main.humidity,
        },
        wind: { // info div?
          speed: response.data.wind.speed,
          deg: response.data.wind.deg
        }, // info div? (hide on shrink?)
        clouds: response.data.clouds.all,
        dt: response.data.dt, // timestamp 
        timezone: response.data.timezone,
        sunrise: response.data.sys.sunrise,
        sunset: response.data.sys.sunset,
        visibility: response.data.visibility
      };
    }
    
    throw new Error('Weather data not available');
  }
};

export default Weather;