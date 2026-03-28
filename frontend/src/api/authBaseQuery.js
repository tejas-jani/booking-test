import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import toast from "react-hot-toast";
import ENV from "@/utils/env";

const showErrorToast = (message) => {
  toast.error(message || "Something went wrong");
};

const rawBaseQuery = fetchBaseQuery({
  baseUrl: ENV.VITE_BASE_URL,
  timeout: 1000 * 60 * 2,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth?.token;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

const authBaseQuery = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error) {
    const errorMessage =
      result.error.data?.message ||
      (typeof result.error.data === "string" ? result.error.data : null) ||
      "Something went wrong";
    showErrorToast(errorMessage);
  }

  return result;
};

export default authBaseQuery;
