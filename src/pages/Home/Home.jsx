import { useMemo, useState } from "react";
import styles from "./Home.module.css";
import ChatDetail from "../../components/ChatDetail/ChatDetail";
import Modal from "../../components/Modal/Modal";
import {
  useCreateChatMutation,
  useGetChatsQuery,
} from "../../app/services/chatApi";
import Sidebar from "../../components/Sidebar/Sidebar";

const CHAT_COLORS = [
  "#ef4444",
  "#8b5cf6",
  "#0ea5e9",
  "#f59e0b",
  "#10b981",
  "#ec4899",
  "#6366f1",
  "#14b8a6",
];

function getChatInitials(title = "") {
  return title
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("") || "?";
}

function getChatColor(value = "") {
  const hash = [...value].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return CHAT_COLORS[hash % CHAT_COLORS.length];
}

function Home() {
  const [activeChatId, setActiveChatId] = useState(null);
  const [search, setSearch] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [chatData, setChatData] = useState("");

  const [createChat, { isLoading: isCreating }] = useCreateChatMutation();
  const { data: chats = [], isLoading } = useGetChatsQuery();

  const preparedChats = useMemo(
    () =>
      chats.map((chat) => {
        const title = chat.title || "Nomsiz chat";
        const colorSource = chat._id || chat.id || title;

        return {
          ...chat,
          uid: colorSource,
          title,
          color: chat.color || getChatColor(colorSource),
          initials: chat.initials || getChatInitials(title),
        };
      }),
    [chats]
  );

  const activeChat =
    preparedChats.find((chat) => chat.uid === activeChatId) ||
    null;

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const chat = {
        title: chatData,
      };
      const res = await createChat(chat).unwrap();
      if (res) {
        setOpenModal(false);
      }
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <div className={styles.home}>
      <Sidebar
        search={search}
        setSearch={setSearch}
        isLoading={isLoading}
        chats={preparedChats}
        activeChat={activeChat}
        setActiveChat={(chat) => setActiveChatId(chat.uid)}
        setOpenModal={setOpenModal}
      />

      {/* ══════════ MAIN ══════════ */}
      <main className={styles.main}>
        <ChatDetail
          activeChat={activeChat}

        />
      </main>
      <Modal isOpen={openModal} onOpen={setOpenModal}>
        Create Chat
        <form onSubmit={handleSubmit}>
          <input
            onChange={(e) => setChatData(e.target.value)}
            value={chatData}
            type="text"
            placeholder="Enter chat name"
          />
          <button>{isCreating ? "Creating..." : "Create"}</button>
        </form>
      </Modal>
    </div>
  );
}

export default Home;
