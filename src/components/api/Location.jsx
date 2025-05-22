import { makeAPIRequest, BASE_URLS, createAxiosInstance } from './API_Service';


const geoAPI = createAxiosInstance(BASE_URLS.GEO);


const Location = {
  /**
   * @param {string} cityName - city name (user input)
   * @returns {Promise<Object>} - return location data
   */
  getLocationByCity: async (cityName) => {
    if (!cityName || !cityName.trim()) {
      throw new Error('City name is required');
    }
    
    const fetchLocation = async (apiKey) => {
      return await geoAPI.get('/direct', {
        params: {
          q: cityName.trim(),
          limit: 1,
          appid: apiKey
        }
      });
    };
    
    const response = await makeAPIRequest(fetchLocation);
    
    if (response.data && response.data.length > 0) {
      return {
        name: response.data[0].name,
        lat: response.data[0].lat,
        lon: response.data[0].lon,
        country: response.data[0].country,
        state: response.data[0].state || null
      };
    }
    
    throw new Error('City not found');
  }
};

export default Location;