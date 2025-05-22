//import
import axios from 'axios';

//api keys
const API_KEYS = {
  OWM_API_KEY1: import.meta.env.VITE_OWM_API_KEY1,
  OWM_API_KEY2: import.meta.env.VITE_OWM_API_KEY2,
  OWM_API_KEY3: import.meta.env.VITE_OWM_API_KEY3,
  OWM_API_KEY4: import.meta.env.VITE_OWM_API_KEY4
};

// Log whether keys were loaded (for debugging)
console.log('API keys loaded from env:', {
  key1: !!import.meta.env.VITE_OWM_API_KEY1,
  key2: !!import.meta.env.VITE_OWM_API_KEY2
});

//base urls
const BASE_URLS = {
  GEO: 'https://api.openweathermap.org/geo/1.0',
  WEATHER_FORECAST: 'https://api.openweathermap.org/data/2.5',
//   FORECAST: 'https://api.openweathermap.org/data/2.5', // Same base URL, different endpoint
  HISTORY: 'https://history.openweathermap.org/data/2.5',
  ONECALL: 'https://api.openweathermap.org/data/2.5/onecall',
};

//function
const createAxiosInstance = (baseURL) => {
    return axios.create({
      baseURL,
      timeout: 10000, // 10 seconds timeout
      headers: {
        'Content-Type': 'application/json'
      }
    });
};

/**
*@param {function} apiCalls - API call function
*@param {string} primaryKeyName - primary API key 
*@param {string} fallbackKeyName - fallback API key
*@return {Promise <object>} - API response
**/

const makeAPIRequest = async (apiCalls, primaryKeyName = 'OWM_API_KEY1') => {
  try {
        const response = await apiCalls(API_KEYS[primaryKeyName]);
console.log('API response:', response.data); // dev only, remem to comment out
    return response;
  } catch (err) {
    console.error("Error fetching data:", err.message);
    
    // Try each available API key if the primary fails
    const keyNames = Object.keys(API_KEYS).filter(key => 
      key !== primaryKeyName && API_KEYS[key]
    );
    
    for (const keyName of keyNames) {
      try {
        console.log(`Trying with backup API key: ${keyName}`);
        const response = await apiCalls(API_KEYS[keyName]);
        return response;
      } catch (fallbackErr) {
        console.error(`Key ${keyName} failed:`, fallbackErr.message);
      }
    }
    
    throw new Error('Vãi l, không lấy được dữ liệu');
  }
};

export { makeAPIRequest, createAxiosInstance, BASE_URLS, API_KEYS };