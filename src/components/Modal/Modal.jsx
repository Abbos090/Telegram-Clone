import styles from './Modal.module.css'

function Modal({children, isOpen, onOpen}) {
  return (
    <div style={{display: isOpen ? "flex" : "none"}} className={styles.modal}>
        <div className={styles.modal__content}>
            {children}
        </div>
        <button onClick={()=> onOpen(false)}>X</button>
    </div>
  )
}

export default Modal