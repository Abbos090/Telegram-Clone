import { toast } from "react-toastify";
import styles from "./ChatDetail.module.css";
import { useEffect, useRef, useState } from "react";
import {
  useDeleteMessageMutation,
  useExitFromChatMutation,
  useGetMessagesQuery,
  useInviteToChatMutation,
} from "../../app/services/chatApi";
import { createSocket, SOCKET_EVENTS } from "../../app/services/socket";
import { IoExitOutline } from "react-icons/io5";
import { useSelector } from "react-redux";

function ChatDetail({ activeChat }) {
  const [invitingChat, setInvitingChat] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [activeMessage, setActiveMessage] = useState(null);

  const [inviteToChat] = useInviteToChatMutation();
  const [exitFromChat] = useExitFromChatMutation();
  const [deleteMessage] = useDeleteMessageMutation();
  const {data: chatMessages = []} = useGetMessagesQuery({ chatId: activeChat?._id });

  const chatTitle = activeChat?.title || activeChat?.name || "Nomsiz chat";
  const chatInitials =
    activeChat?.initials || chatTitle[0]?.toUpperCase() || "?";

  const { token, user } = useSelector((state) => state.authSlice);

  const socketRef = useRef(null);
  const messagesAreaRef = useRef(null);

  console.log(activeMessage)


  useEffect(() => {
    const chatId = activeChat?._id || activeChat?.id;

    if (chatMessages.length) {
      console.log(chatMessages);
      setMessages(chatMessages);
    }

    if (!token || !chatId) {
      socketRef.current = null;
      return;
    }

    const socket = createSocket(token);

    socketRef.current = socket;

    socket.emit(SOCKET_EVENTS.join, chatId);

    socket.on(SOCKET_EVENTS.receive, (newMessage) => {
      setMessages((prev) => [...prev, newMessage]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [activeChat, token]);

  useEffect(() => {
    if (messagesAreaRef.current) {
      messagesAreaRef.current.scrollTo({
        top: messagesAreaRef.current.scrollHeight,
        behavior: "smooth",
      });
    }

    
  }, [messages]);

  useEffect(() => {
    if (chatMessages.length) {
      setMessages(chatMessages);
    }
  }, [chatMessages]);

  function sendMessage(e) {
    e.preventDefault();

    const chatId = activeChat?._id || activeChat?.id;
    const text = message.trim();

    if (!text || !chatId) return;

    if (!socketRef.current || !text || !chatId) return;

    socketRef.current.emit(SOCKET_EVENTS.send, {
      chatId,
      text,
    });

    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const chatId = activeChat?._id || activeChat?.id;
    const username = invitingChat.trim();

    if (!chatId || !username) {
      toast.error("Chat yoki username topilmadi.");
      return;
    }

    try {
      await inviteToChat({ chatId, data: { username } }).unwrap();
      setInvitingChat("");
      toast.success("Taklif yuborildi!");
    } catch (err) {
      toast.error(err.data.message || "Taklif yuborishda xatolik yuz berdi.");
    }
  }

  async function handleExitChat() {
    const chatId = activeChat?._id || activeChat?.id;

    if (!chatId) {
      toast.error("Chat ID topilmadi.");
      return;
    }

    try {
      await exitFromChat({ chatId }).unwrap();
      toast.success("Chatdan chiqildi.");
    } catch (err) {
      toast.error(err?.data?.message || "Chatdan chiqishda xatolik yuz berdi.");
    }
  }

  async function handleDelete(chatId, messageId) {
    const res = await deleteMessage({ chatId, messageId }).unwrap()
    console.log(res)

    setActiveMessage(null);
  }

  async function handleEdit(message) {
    console.log("edit", message);

    setActiveMessage(null);
  }
  console.log(activeChat)


  return (
    <div className={styles.chatDetail}>
      {activeChat ? (
        <>
          {/* Chat header */}
          <div className={styles.chatHeader}>
            <div className={styles.chatHeaderLeft}>
              <div
                className={styles.chatHeaderAvatar}
                style={{ background: activeChat.color }}
              >
                {chatInitials}
              </div>
              <div>
                <div className={styles.chatHeaderName}>{chatTitle}</div>
                <div className={styles.chatHeaderStatus}>
                  {activeChat.online ? "Online" : "Chat"}
                </div>
              </div>
            </div>
            <div className={styles.chatHeaderActions}>
              <form onSubmit={handleSubmit} className={styles.inviteForm}>
                <input
                  value={invitingChat}
                  onChange={(e) => setInvitingChat(e.target.value)}
                  className={styles.inviteInput}
                  type="text"
                  placeholder="Invite your friend..."
                />
                <button type="submit">Invite</button>
              </form>
              <button
                type="button"
                className={styles.chatHeaderBtn}
                title="Qo'ng'iroq"
              >
                <svg
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.96a16 16 0 0 0 6.13 6.13l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                className={styles.chatHeaderBtn}
                title="Video qo'ng'iroq"
              >
                <svg
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <polygon points="23 7 16 12 23 17 23 7" />
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleExitChat}
                className={`${styles.chatHeaderBtn} ${styles.exitBtn}`}
                title="Chiqish"
              >
                <IoExitOutline fontSize={20} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={messagesAreaRef} className={styles.messagesArea}>
            <div className={styles.dateDivider}>Bugun</div>

            {messages.map((msg) => {
              const isMine = msg.sender._id === user._id;

              return (
                <div
                  key={msg._id || msg.id}
                  className={`${styles.messageWrapper} ${
                    isMine ? styles.wrapperOut : styles.wrapperIn
                  }`}
                >
                  {/* 3 dots */}
                  <button
                    className={`${styles.messageMenuBtn} ${
                      isMine ? styles.menuLeft : styles.menuRight
                    }`}
                    onClick={() => setActiveMessage(msg)}
                  >
                    ⋮
                  </button>

                  {/* Message */}
                  <div
                    className={`${styles.messageBubble} ${
                      isMine ? styles.messageOut : styles.messageIn
                    }`}
                  >
                    <span>{msg.sender.username}: </span>

                    <p>{msg.text}</p>

                    <div className={styles.messageMeta}>
                      {msg.time}

                      {isMine && (
                        <svg
                          width="14"
                          height="14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="M20 6L9 17l-5-5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Modal */}
          {activeMessage && (
            <div
              className={styles.modalOverlay}
              onClick={() => setActiveMessage(null)}
            >
              <div
                className={styles.messageModal}
                onClick={(e) => e.stopPropagation()}
              >
                <button onClick={() => handleEdit(activeMessage)}>Edit</button>

                <button onClick={() => handleDelete(activeChat._id, activeMessage._id)}>
                  Delete
                </button>
              </div>
            </div>
          )}

          {/* Input */}
          <form onSubmit={sendMessage} className={styles.inputArea}>
            <div className={styles.inputWrap}>
              <button
                type="button"
                className={styles.attachBtn}
                title="Fayl biriktirish"
              >
                <svg
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <input
                className={styles.messageInput}
                type="text"
                placeholder="Xabar yozing..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button type="button" className={styles.attachBtn} title="Emoji">
                <svg
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 13s1.5 2 4 2 4-2 4-2" />
                  <line
                    x1="9"
                    y1="9"
                    x2="9.01"
                    y2="9"
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                  <line
                    x1="15"
                    y1="9"
                    x2="15.01"
                    y2="9"
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                </svg>
              </button>
            </div>
            <button className={styles.sendBtn} title="Yuborish">
              <svg
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <line x1="22" y1="2" x2="11" y2="13" strokeLinecap="round" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </>
      ) : (
        /* Empty state */
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <svg width="32" height="32" fill="none" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M20.665 3.717L2.93 10.427c-1.215.486-.938 1.462-.172 1.71l4.52 1.43 10.45-6.604c.498-.3.952-.139.578.192L9.116 14.23l-.286 4.812c.42 0 .606-.192.84-.42l2.014-1.962 4.196 3.12c.773.428 1.33.21 1.523-.716l2.754-13.015c.281-1.13-.43-1.64-1.492-1.332z"
              />
            </svg>
          </div>
          <div className={styles.emptyTitle}>Xabar boshlang</div>
          <div className={styles.emptySubtitle}>
            Chap tarafdagi chatlardan birini tanlang yoki yangi suhbat boshlang
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatDetail;
