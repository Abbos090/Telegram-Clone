import { useState } from "react";
import { FaCheck } from "react-icons/fa";
import styles from "./Notification.module.css";
import { TbX } from "react-icons/tb";
import { useAcceptMutation, useRejectMutation } from "../../app/services/chatApi";
import { toast } from "react-toastify";

const inviteFilters = ["all", "accepted", "rejected", "pending"];
const getInviteStatus = (invite) => {
  const status = invite.status?.toLowerCase();

  return status === "declined" ? "rejected" : status || "pending";
};

function Notification({ myInvites }) {
  const [acceptInvite] = useAcceptMutation();
  const [rejectInvite] = useRejectMutation();
  const [processingInviteId, setProcessingInviteId] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");

  const invites = myInvites || [];
  const filteredInvites =
    activeFilter === "all"
      ? invites
      : invites.filter((invite) => getInviteStatus(invite) === activeFilter);

  function getFilterCount(filter) {
    if (filter === "all") {
      return invites.length;
    }

    return invites.filter((invite) => getInviteStatus(invite) === filter).length;
  }

  async function handleAccept(inviteId) {
    setProcessingInviteId(inviteId);

    try {
      await acceptInvite(inviteId).unwrap();
    } catch {
      toast.error("Error accepting invite. Please try again.");
    } finally {
      setProcessingInviteId(null);
    }
  }

  async function handleReject(inviteId) {
    setProcessingInviteId(inviteId);

    try {
      await rejectInvite(inviteId).unwrap();
    } catch {
      toast.error("Error rejecting invite. Please try again.");
    } finally {
      setProcessingInviteId(null);
    }
  }

  return (
    <div className={styles.notification}>
      <div className={styles.filterTabs}>
        {inviteFilters.map((filter) => (
          <button
            className={`${styles.filterTab} ${
              activeFilter === filter ? styles.activeFilterTab : ""
            }`}
            key={filter}
            onClick={() => setActiveFilter(filter)}
            type="button"
          >
            <span>{filter}</span>
            <small>{getFilterCount(filter)}</small>
          </button>
        ))}
      </div>

      <ul>
        {filteredInvites.map((invite) => {
          const status = getInviteStatus(invite);
          const isPending = status === "pending";

          return (
            <li
              className={`${styles.inviteItem} ${styles[status] || ""}`}
              key={invite._id}
            >
              <div>
                <strong>Username:</strong> {invite.from.username} <br />
                {/* <strong>Chat:</strong> {invite.chatId.title} */}
                <span className={styles.statusBadge}>{status}</span>
              </div>

              {isPending && (
                <div className={styles.notificationActions}>
                  <button
                    className={styles.acceptBtn}
                    disabled={processingInviteId === invite._id}
                    onClick={() => handleAccept(invite._id)}
                    type="button"
                  >
                    <FaCheck />
                  </button>

                  <button
                    className={styles.rejectBtn}
                    disabled={processingInviteId === invite._id}
                    onClick={() => handleReject(invite._id)}
                    type="button"
                  >
                    <TbX />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {filteredInvites.length === 0 && (
        <p className={styles.emptyMessage}>Invites not found</p>
      )}
    </div>
  );
}

export default Notification
