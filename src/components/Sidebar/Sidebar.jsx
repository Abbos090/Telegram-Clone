import { useEffect, useRef, useState } from "react";
import Dragon from "../Dragon/Dragon";
import styles from "./Sidebar.module.css";
import { IoMdNotifications } from "react-icons/io";
import Notification from "../Notification/Notification";
import { useMyInvitesQuery } from "../../app/services/chatApi";

function Sidebar({
  search,
  setSearch,
  isLoading,
  chats,
  activeChat,
  setActiveChat,
  setOpenModal,
}) {
  const [isDragonOpen, setIsDragonOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(
    () => localStorage.getItem("theme") === "dark",
  );

  let { data: myInvites } = useMyInvitesQuery();
  const pendingInvitesCount =
    myInvites?.filter((invite) => invite.status?.toLowerCase() === "pending")
      .length || 0;

  const filteredChats = chats?.filter((chat) =>
    chat.title?.toLowerCase().includes(search.toLowerCase()),
  );

  const user = JSON.parse(localStorage.getItem("user"));


  const panelRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = isDarkMode ? "dark" : "light";
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  useEffect(() => {
    if (!isNotificationOpen) return;

    function handleNotification(e) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target)
      ) {
        setIsNotificationOpen(false);
      }
    }

    document.addEventListener("click", handleNotification);

    return () => {
      document.removeEventListener("click", handleNotification);
    };
  }, [isNotificationOpen]);

  return (
    <div className={styles.wrapper}>
      {/* ══════════ SIDEBAR ══════════ */}
      <aside className={styles.sidebar}>
        {isNotificationOpen && (
          <div ref={panelRef} className={styles.notificationPanel}>
            <Notification myInvites={myInvites} />
          </div>
        )}
        <span className={styles.notificationCount}>{pendingInvitesCount}</span>
        {/* Header */}
        <div className={styles.sidebarHeader}>
          <div className={styles.brandRow}>
            <div className={styles.brandIcon}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                <path
                  fill="#fff"
                  d="M20.665 3.717L2.93 10.427c-1.215.486-.938 1.462-.172 1.71l4.52 1.43 10.45-6.604c.498-.3.952-.139.578.192L9.116 14.23l-.286 4.812c.42 0 .606-.192.84-.42l2.014-1.962 4.196 3.12c.773.428 1.33.21 1.523-.716l2.754-13.015c.281-1.13-.43-1.64-1.492-1.332z"
                />
              </svg>
            </div>
            <span className={styles.brandName}>Telegram Clone</span>
          </div>
          <div className={styles.headerActions}>
            <button
              onClick={() => setOpenModal(true)}
              className={styles.iconBtn}
              title="Yangi chat"
            >
              <svg
                width="26"
                height="26"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            </button>
            <IoMdNotifications
              style={{ width: "26px", height: "26px", marginTop: "4px" }}
              className={styles.iconBtn}
              title="Bildirishnomalar"
              ref={buttonRef}
              onClick={() => setIsNotificationOpen((prev) => !prev)}
            />
          </div>
        </div>

        {/* Search */}
        <div className={styles.searchWrap}>
          <div className={styles.searchBox}>
            <svg
              className={styles.searchIcon}
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" strokeLinecap="round" />
            </svg>
            <input
              className={styles.searchInput}
              type="text"
              placeholder="Qidirish..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.sectionLabel}>Xabarlar</div>

        {/* Chat list */}
        <div className={styles.chatList}>
          {isLoading ? (
            <h2 style={{ color: "white" }}>Loading...</h2>
          ) : (
            filteredChats?.map((chat) => (
              <div
                key={chat.uid}
                className={`${styles.chatItem} ${activeChat?.uid === chat.uid ? styles.active : ""}`}
                onClick={() => setActiveChat(chat)}
              >
                <div
                  className={styles.avatar}
                  style={{ background: chat.color }}
                >
                  {chat.initials}
                </div>
                <div className={styles.chatInfo}>
                  <div className={styles.chatTop}>
                    <span className={styles.chatName}>{chat.title}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Profile footer */}
        <div className={styles.sidebarFooter}>
          {isDragonOpen && (
            <Dragon
              showThemeToggle
              isDarkMode={isDarkMode}
              onToggleTheme={() => setIsDarkMode((prev) => !prev)}
            />
          )}
          <div
            onClick={() => setIsDragonOpen(!isDragonOpen)}
            className={`${styles.profileRow} ${isDragonOpen ? styles.profileRowActive : ""}`}
          >
            <div className={styles.profileAvatar}>
              {user.username[0]?.toUpperCase() || "M"}
            </div>
            <div>
              <div className={styles.profileName}>Mening profilim</div>
              <div className={styles.profileStatus}>Online</div>
            </div>
            <svg
              className={styles.profileChevron}
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                d="m18 15-6-6-6 6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default Sidebar;
