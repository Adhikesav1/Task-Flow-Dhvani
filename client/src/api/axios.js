import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let accessToken = null;



//basic getter setter

//setting the access token got from backend
export const setAccessToken = (token) => {
  accessToken = token;
};

//gettting the access token got from backend
export const getAccessToken = () => accessToken;

const api = axios.create({
  baseURL: API_URL,
  // browser automatically sends http only cookie to backend
  withCredentials: true,
});

// attach JWT token to every request similar to http interceptor in angular 
api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// queue to prevent multiple requests at same time

// is the token refresh req sent
let isRefreshing = false;
let failedQueue = [];


const processQueue = (error, token = null) => {
  // failed request gets stored here
  failedQueue.forEach((prom) => {
    //if refresh failes to post error
    if (error) prom.reject(error);
    //else if refresh success to set the token
    else prom.resolve(token);
  });
  failedQueue = [];
};

// sees 401 responses and  refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Skip refresh for auth endpoints
    const isAuthRoute = originalRequest.url?.includes('/auth/');
    // checking if 401 and request is retryed
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        //here should use axios.post instead of api.post, so the failed refresh wont cause and refresh and stuck in loop
        const { data } = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = data.data?.accessToken || data.accessToken;
        //refresh didnt provide an token
        if (!newToken) throw new Error('Access token missing from refresh response');

        //new accesstoken value set
        setAccessToken(newToken);
        //all queued api gets new tokens
        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        //replays the original failed request again
        return api(originalRequest);

        //catching error while refreshing
      } catch (refreshError) {
        processQueue(refreshError, null);
        setAccessToken(null);
        return Promise.reject(refreshError);
      } finally {
        // after everything completed each time set the value isrefresh  false
        isRefreshing = false;
      }
    }
    // if there are erorrs to return to componenet
    return Promise.reject(error);
  }
);

export default api;