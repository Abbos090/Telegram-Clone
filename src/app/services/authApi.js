import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://rtk-chat-backend.onrender.com",
  }),
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (newUser) => ({
        url: "/api/v1/auth/register",
        method: "POST",
        body: newUser,
      }),
    }),
    login: builder.mutation({
      query: (user) => ({
        url: "/api/v1/auth/login",
        method: "POST",
        body: user,
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
