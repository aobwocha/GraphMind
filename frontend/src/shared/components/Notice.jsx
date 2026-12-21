import styles from "./Notice.module.css";

/** A short message about the result of an action. Screen readers announce it. */
export function Notice({ kind = "error", children }) {
  return (
    <div
      className={`${styles.notice} ${styles[kind]}`}
      role={kind === "error" ? "alert" : "status"}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="10" cy="10" r="8" />
        <path d={kind === "error" ? "M10 6v4.5M10 14h.01" : "m6.5 10.5 2.5 2.5 4.5-5.5"} />
      </svg>
      <div>{children}</div>
    </div>
  );
}
