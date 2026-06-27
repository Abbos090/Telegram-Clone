import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const REJECTED_INVITES_STORAGE_KEY = "telegramCloneRejectedInvites";

function getRejectedInvitesStorageKey() {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    const userKey = user?._id || user?.id || user?.username || token || "guest";

    return `${REJECTED_INVITES_STORAGE_KEY}:${userKey}`;
  } catch {
    return `${REJECTED_INVITES_STORAGE_KEY}:guest`;
  }
}

function getRejectedInvites() {
  try {
    const invites = JSON.parse(
      localStorage.getItem(getRejectedInvitesStorageKey()),
    );

    return Array.isArray(invites) ? invites : [];
  } catch {
    return [];
  }
}

function saveRejectedInvite(invite) {
  const rejectedInvite = { ...invite, status: "rejected" };
  const rejectedInvites = getRejectedInvites();
  const nextRejectedInvites = [
    rejectedInvite,
    ...rejectedInvites.filter((item) => item._id !== rejectedInvite._id),
  ];

  localStorage.setItem(
    getRejectedInvitesStorageKey(),
    JSON.stringify(nextRejectedInvites),
  );
}

function normalizeInviteStatus(invite) {
  if (!invite) return invite;

  const status = invite.status?.toLowerCase();

  return {
    ...invite,
    status: status === "declined" ? "rejected" : status || "pending",
  };
}

function mergeRejectedInvites(invites = []) {
  const normalizedInvites = invites.map(normalizeInviteStatus);
  const inviteIds = new Set(normalizedInvites.map((invite) => invite._id));
  const rejectedInvites = getRejectedInvites().filter(
    (invite) => invite?._id && !inviteIds.has(invite._id),
  );

  return [...normalizedInvites, ...rejectedInvites.map(normalizeInviteStatus)];
}

export const chatApi = createApi({
  reducerPath: "chatApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://rtk-chat-backend.onrender.com",
    prepareHeaders: (headers, { getState }) => {
      // 1. Get the token from your state (e.g., from an 'auth' slice)
      let localStorageToken = localStorage.getItem("token");
      const token = getState().authSlice.token || localStorageToken;

      // 2. If the token exists, set the 'Authorization' header
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }

      return headers;
    },
  }),
  tagTypes: ["Chats", "Invites"],
  endpoints: (builder) => ({
    createChat: builder.mutation({
      query: (data) => ({
        url: "/api/v1/chats",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Chats"],
    }),
    getChats: builder.query({
      query: () => ({
        url: "/api/v1/chats",
      }),
      providesTags: ["Chats"],
    }),
    myInvites: builder.query({
      query: () => ({
        url: "/api/v1/invites",
      }),
      transformResponse: (response) => mergeRejectedInvites(response),
      providesTags: ["Invites"],
    }),
    inviteToChat: builder.mutation({
      query: ({ chatId, data }) => ({
        url: `/api/v1/chats/${chatId}/invite`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Chats"],
    }),
    accept: builder.mutation({
      query: (inviteId) => ({
        url: `/api/v1/invites/${inviteId}/accept`,
        method: "POST",
      }),
      async onQueryStarted(inviteId, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          chatApi.util.updateQueryData("myInvites", undefined, (draft) => {
            const invite = draft?.find((item) => item._id === inviteId);

            if (invite) {
              invite.status = "accepted";
            }
          }),
        );

        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
      invalidatesTags: ["Invites", "Chats"],
    }),
    reject: builder.mutation({
      query: (inviteId) => ({
        url: `/api/v1/invites/${inviteId}/reject`,
        method: "POST",
      }),
      async onQueryStarted(inviteId, { dispatch, queryFulfilled }) {
        let rejectedInviteSnapshot = null;
        const patchResult = dispatch(
          chatApi.util.updateQueryData("myInvites", undefined, (draft) => {
            const invite = draft?.find((item) => item._id === inviteId);

            if (invite) {
              rejectedInviteSnapshot = JSON.parse(JSON.stringify(invite));
              invite.status = "rejected";
            }
          }),
        );

        try {
          await queryFulfilled;
          if (rejectedInviteSnapshot) {
            saveRejectedInvite(rejectedInviteSnapshot);
          }
        } catch {
          patchResult.undo();
        }
      },
    }),

    exitFromChat: builder.mutation({
      query: ({ chatId }) => ({
        url: `/api/v1/chats/${chatId}/leave`,
        method: "DELETE",
      }),
      invalidatesTags: ["Chats"],
    }),
    getMessages: builder.query({
      query: ({ chatId }) => ({
        url: `/api/v1/chats/${chatId}/messages`,
      }),
    }),

    deleteMessage: builder.mutation({
      query: ({ chatID, messageId }) => ({
        url: `/api/v1/chats/${chatID}/messages/${messageId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Chats"],
    }),
  }),
});

export const {
  useCreateChatMutation,
  useGetChatsQuery,
  useMyInvitesQuery,
  useInviteToChatMutation,
  useAcceptMutation,
  useRejectMutation,
  useExitFromChatMutation,
  useGetMessagesQuery,
  useDeleteMessageMutation,
} = chatApi;
