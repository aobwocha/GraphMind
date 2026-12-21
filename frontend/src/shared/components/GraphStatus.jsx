import { Button } from "./Button";
import styles from "./GraphStatus.module.css";

/** Shown in place of the nodes while they load, if they fail to load, or if there are none. */
export function GraphStatus({ status, onRetry, action }) {
  if (status === "loading") {
    return (
      <div className={styles.state} role="status">
        <p>Loading your nodes…</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={styles.state} role="alert">
        <h2>Your nodes could not be loaded</h2>
        <p>Check your connection, then try again.</p>
        <Button size="lg" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.state}>
      <h2>No nodes yet</h2>
      <p>A node holds one idea. Add a few, then link the ones that relate.</p>
      {action}
    </div>
  );
}
