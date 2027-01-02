import { useAppState } from '../../context/AppStateContext'
import styles from '../../pages/admin/AdminPages.module.css'

/** Shows a loading or error banner for admin data, with a retry button. */
export default function AdminDataNotice() {
  const { adminError, isLoading, reloadAdminData } = useAppState()

  if (isLoading) {
    return (
      <p className={styles.noticeLoading} role="status">
        Loading admin data…
      </p>
    )
  }

  if (!adminError) return null

  return (
    <div className={styles.noticeError} role="alert">
      <span>{adminError}</span>
      <button
        className={styles.secondaryButton}
        onClick={() => void reloadAdminData()}
        type="button"
      >
        Retry
      </button>
    </div>
  )
}
