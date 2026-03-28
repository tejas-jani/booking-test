import { createApi } from "@reduxjs/toolkit/query/react";
import publicBaseQuery from "./publicBaseQuery";

export const publicApi = createApi({
  reducerPath: "publicApi",
  baseQuery: publicBaseQuery,
  endpoints: (builder) => ({
    getBookingLinkBySlug: builder.query({
      query: (slug) => `/api/public/booking-links/${encodeURIComponent(slug)}`,
    }),
    bookSlot: builder.mutation({
      query: ({ slug, ...body }) => ({
        url: `/api/public/booking-links/${encodeURIComponent(slug)}/book`,
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useGetBookingLinkBySlugQuery, useBookSlotMutation } = publicApi;
