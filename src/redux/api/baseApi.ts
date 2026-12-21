import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "./axiosBaseQuery";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: [
    "USER",
    "USERS",
    "PARCELS",
    "STATS",
    "SLOTS",
    "CONFIG",
    "NOTIFICATIONS",
    "MESSAGES",
    "COURIER_TASKS",
  ],
  endpoints: () => ({}),
});
