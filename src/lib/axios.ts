import {config} from "@/config";
import axios, { type AxiosRequestConfig } from "axios";

export const axiosInstance = axios.create({
  baseURL: config.baseApiUrl,
  withCredentials: true,
    // ✅ এই অংশটি অ্যারে প্যারামিটার সঠিকভাবে ফরম্যাট করবে
  paramsSerializer: (params) => {
    if (!params) {
      return "";
    }
    
    const searchParams = new URLSearchParams();
    for (const key of Object.keys(params)) {
      const value = params[key];

      if (Array.isArray(value)) {
        // ?key=value1&key=value2 ফরম্যাট তৈরি করবে
        value.forEach((item) => {
          if (item !== null && item !== undefined) {
            searchParams.append(key, item);
          }
        });
      } else if (value !== null && value !== undefined) {
        searchParams.append(key, value);
      }
    }
    return searchParams.toString();
  },
});

// Add a request interceptor
axiosInstance.interceptors.request.use(
  function (config) {
    // Do something before request is sent
    // console.log("Axios Config : ", config);
    return config;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  }
);

let isRefreshing = false;

let pendingQueue: {
  resolve: (value: unknown) => void;
  reject: (value: unknown) => void;
}[] = [];

const processQueue = (error: unknown) => {
  pendingQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(null);
    }
  });

  pendingQueue = [];
};

// Add a response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    // console.log("Request failed", error.response.data.message);

    const originalRequest = error.config as AxiosRequestConfig & {
      _retry: boolean;
    };

    if (
      (error?.response?.status === 401 ||
        (error?.response?.status === 500 &&
          error?.response?.data?.message === "jwt expired")) &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh-token") &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/register")
    ) {
      console.log("Your token is expired");

      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        })
          .then(() => axiosInstance(originalRequest))
          .catch((error) => Promise.reject(error));
      }

      isRefreshing = true;
      try {
        const res = await axiosInstance.post("/auth/refresh-token");
        console.log("New Token arrived", res);

        processQueue(null);

        return axiosInstance(originalRequest);
      } catch (error) {
        processQueue(error);
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    //* For Everything
    return Promise.reject(error);
  }
);
