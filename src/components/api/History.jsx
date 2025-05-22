import { makeAPIRequest, BASE_URLS, createAxiosInstance } from './API_Service';

//Note 2: Không dùng vì không gọi được, cần nghiên cứu thêm
// Note: Education plan được có 6 tháng, nhớ revoke billing 
// trước khi nó trừ tiền của m

const historyAPI = createAxiosInstance(BASE_URLS.HISTORY);


/**
 * @param {Date|number} date - current date
 * @returns {Date} - 5 days ago
 */

//tối đa hiện 5 ngày trước, vì không rảnh đi làm thêm cái tính năng
//nhập ngày xem historical data làm gì
const withinPast5Days = (date) => {
  const now = new Date();
  const fiveDaysAgo = new Date();
  fiveDaysAgo.setDate(now.getDate() - 5);
  
  const checkDate = date instanceof Date ? date : new Date(date * 1000);
  
  if (checkDate < fiveDaysAgo) {
    console.warn('Date adjusted to 5 days ago due to free plan limitations. Upgrade to premium plan to access more historical data.');
    return fiveDaysAgo;
  }
  if (checkDate > now) {
    console.warn('Future date adjusted to current time');
    return now;
  }
  
  return checkDate;
};

const History = {
  /**
   * @param {number} lat 
   * @param {number} lon 
   * @param {Date|number} date - nhận object Date hoặc timestamp (theo giây)
   * @param {string} units - Units (metric, imperial, standard)
   * @returns {Promise<Object>} - return historical weather data
   */
  getHistoricalData: async (lat, lon, date, units = 'metric') => {
    if (lat === undefined || lon === undefined) {
      throw new Error('Latitude and longitude are required');
    }
    
    //5 ngày
    const adjustedDate = withinPast5Days(date);
    const dt = Math.floor(adjustedDate.getTime() / 1000);
    
    // tính timestamp
    const startDate = new Date(dt * 1000);
    startDate.setHours(0, 0, 0, 0);
    const start = Math.floor(startDate.getTime() / 1000);
    
    const endDate = new Date(dt * 1000);
    endDate.setHours(23, 59, 59, 999);
    const end = Math.floor(endDate.getTime() / 1000);
    
    const fetchHistorical = async (apiKey) => {
      return await historyAPI.get('/history', {
        params: {
          lat,
          lon,
          type: 'hour',  // doc nó bảo giữ hour
          start: start,
          end: end,
          units,
          appid: apiKey
        }
      });
    };
    
    const response = await makeAPIRequest(fetchHistorical);

    if (response.data && response.data.list && response.data.list.length > 0) {
      // Format lại cho dễ nuốt, lấy buổi trưa thôi 
      const midDayIndex = Math.floor(response.data.list.length / 2);
      const data = response.data.list[midDayIndex];
      
      return {
        date: new Date(data.dt * 1000),
        weather: {
          description: data.weather[0].description,
          icon: data.weather[0].icon,
          id: data.weather[0].id,
          main: data.weather[0].main
        },
        temp: data.main.temp,
        feels_like: data.main.feels_like,
        pressure: data.main.pressure,
        humidity: data.main.humidity,
        clouds: data.clouds.all,
        visibility: data.visibility || 10000,
        wind_speed: data.wind.speed,
        wind_deg: data.wind.deg,
        city_name: response.data.city_id ? response.data.city_name : 'Unknown'
      };
    }
    
    throw new Error('Historical data not available for this date');
  },
  
  // /**
  //  * @param {number} lat 
  //  * @param {number} lon
  //  * @param {Date|number} date 
  //  * @param {string} units 
  //  * @returns {Promise<Object>} - return daily aggregated weather data
  //  */
  // getDailyAggregate: async (lat, lon, date, units = 'metric') => {
  //   if (lat === undefined || lon === undefined) {
  //     throw new Error('Latitude and longitude are required');
  //   }
    
  //   // 5 days ago
  //   const adjustedDate = withinPast5Days(date);
  //   // Make sure this is a past date, not future
  //   const dt = Math.floor(adjustedDate.getTime() / 1000);
    
  //   // Debug timestamp to ensure it's in the past
  //   console.log('Using historical timestamp:', dt, 'for date:', adjustedDate.toISOString());
    
  //   const fetchDailyAggregate = async (apiKey) => {
  //     // Use API v2.5 for historical data - requires Unix timestamp
  //     return await historyAPI.get('/aggregated/day', {
  //       params: {
  //         lat,
  //         lon,
  //         dt: dt,
  //         units,
  //         appid: apiKey
  //       }
  //     });
  //   };
    
  //   try {
  //     const response = await makeAPIRequest(fetchDailyAggregate);
      
  //     if (response.data && response.data.result) {
  //       const data = response.data.result;
  //       return {
  //         date: adjustedDate,
  //         temp: {
  //           average: data.temp.average,
  //           min: data.temp.min,
  //           max: data.temp.max
  //         },
  //         pressure: data.pressure.average,
  //         humidity: data.humidity.average,
  //         wind: {
  //           speed: data.wind.speed.average,
  //           deg: data.wind.direction.average
  //         },
  //         clouds: data.clouds.all.average,
  //         precipitation: data.precipitation.value
  //       };
  //     }
      
  //     throw new Error('Aggregated data not available');
  //   } catch (error) {
  //     console.error('Historical API error:', error);
  //         }
  // },
  
  /**
   * @param {number} lat
   * @param {number} lon
   * @param {number} days - number of days to look back (will be limited to max 5)
   * @param {string} units
   * @returns {Promise<Array>} - Array of historical weather data
   */
  getMultiDayHistory: async (lat, lon, days = 5, units = 'metric') => {
    // max 5 days
    const daysToFetch = Math.min(5, Math.max(1, days));
    if (daysToFetch !== days) {
      console.warn(`Requested ${days} days of history, but limited to ${daysToFetch} days due to free plan limitations`);
    }
    
    const today = new Date();
    const promises = [];
    
    // Create promises for each day's historical data (always from today)
    for (let i = 1; i <= daysToFetch; i++) {
      const pastDate = new Date();
      pastDate.setDate(today.getDate() - i);
      const timestamp = Math.floor(pastDate.getTime() / 1000);
      
      // Debug each timestamp
      console.log(`Historical request ${i}: date=${pastDate.toISOString()}, timestamp=${timestamp}`);
      
      promises.push(History.getDailyAggregate(lat, lon, timestamp, units)
        .catch(error => {
          console.error(`Error fetching day ${i} historical data:`, error);
          return null; // Return null for failed requests
        }));
    }
    
    // Wait for all promises to resolve
    const results = await Promise.all(promises);
    
    // Filter out any null results from failed requests
    return results.filter(result => result !== null);
  }
};

//Trong trường hợp động lại cái project này lần nữa trong đời: 
//nhớ add billing plan bắt người dùng trả phí vào nếu muốn
//xem historical data.

export default History;