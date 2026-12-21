import { useState } from "react";
import { Button } from "../../../shared/components/Button";
import { Dialog } from "../../../shared/components/Dialog";
import dialogStyles from "../../../shared/components/Dialog.module.css";
import { Notice } from "../../../shared/components/Notice";
import formStyles from "../../../shared/styles/form.module.css";
import styles from "../styles/AddNodeDialog.module.css";

const FILTER_FROM = 8;

export function AddNodeDialog({ nodes, onAdd, onClose }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [linkIds, setLinkIds] = useState([]);
  const [filter, setFilter] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const visible = nodes.filter((node) =>
    (node.title || "").toLowerCase().includes(filter.trim().toLowerCase())
  );

  function toggle(id) {
    setLinkIds((prev) =>
      prev.includes(id) ? prev.filter((other) => other !== id) : [...prev, id]
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onAdd({ title, description, linkIds });
    } catch (err) {
      console.error("Failed to add the node:", err);
      setError("The node was not added. Try again in a moment.");
      setSaving(false);
    }
  }

  return (
    <Dialog title="Add node" onClose={onClose}>
      <form className={formStyles.form} onSubmit={handleSubmit}>
        <div className={formStyles.field}>
          <label className={formStyles.label} htmlFor="node-title">
            Title
          </label>
          <input
            id="node-title"
            className={formStyles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={255}
            required
          />
        </div>

        <div className={formStyles.field}>
          <label className={formStyles.label} htmlFor="node-notes">
            Notes
          </label>
          <textarea
            id="node-notes"
            className={formStyles.input}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
          />
        </div>

        {nodes.length > 0 && (
          <fieldset className={styles.links}>
            <legend className={formStyles.label}>
              Link to
              {linkIds.length > 0 && (
                <span className={styles.count}> ({linkIds.length} selected)</span>
              )}
            </legend>
            {nodes.length > FILTER_FROM && (
              <input
                type="search"
                className={formStyles.input}
                aria-label="Find a node to link"
                placeholder="Find a node"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            )}
            <div className={styles.options}>
              {visible.map((node) => (
                <label key={node.id} className={styles.option}>
                  <input
                    type="checkbox"
                    checked={linkIds.includes(node.id)}
                    onChange={() => toggle(node.id)}
                  />
                  <span>{node.title || "Untitled"}</span>
                </label>
              ))}
              {visible.length === 0 && (
                <p className={styles.none}>No node has a title like that.</p>
              )}
            </div>
          </fieldset>
        )}

        {error && <Notice>{error}</Notice>}

        <div className={dialogStyles.actions}>
          <Button size="lg" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" size="lg" type="submit" disabled={saving}>
            {saving ? "Adding…" : "Add node"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
