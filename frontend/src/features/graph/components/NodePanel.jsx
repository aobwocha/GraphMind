import { useEffect, useRef } from "react";
import { Button } from "../../../shared/components/Button";
import styles from "../styles/NodePanel.module.css";

/** Details of the selected node, shown beside the graph so that its links stay visible. */
export function NodePanel({ node, linked, onSelect, onDelete, onClose }) {
  const titleRef = useRef(null);

  useEffect(() => {
    titleRef.current.focus({ preventScroll: true });
  }, [node.id]);

  return (
    <aside
      className={styles.panel}
      aria-label="Selected node"
      onKeyDown={(event) => event.key === "Escape" && onClose()}
    >
      <div className={styles.header}>
        <h2 ref={titleRef} tabIndex={-1} className={styles.title}>
          {node.title || "Untitled"}
        </h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" />
          </svg>
        </button>
      </div>

      <p className={node.description ? styles.notes : styles.none}>
        {node.description || "No notes"}
      </p>

      <section>
        <h3 className={styles.heading}>Linked nodes</h3>
        {linked.length === 0 ? (
          <p className={styles.none}>No links yet</p>
        ) : (
          <ul className={styles.linked}>
            {linked.map((other) => (
              <li key={other.id}>
                <button type="button" onClick={() => onSelect(other.id)}>
                  {other.title || "Untitled"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Button className={styles.delete} onClick={onDelete}>
        Delete node
      </Button>
    </aside>
  );
}
