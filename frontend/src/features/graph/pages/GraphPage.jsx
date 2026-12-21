import { useState } from "react";
import { Button } from "../../../shared/components/Button";
import { Dialog } from "../../../shared/components/Dialog";
import dialogStyles from "../../../shared/components/Dialog.module.css";
import { GraphStatus } from "../../../shared/components/GraphStatus";
import { Navbar } from "../../../shared/components/NavbarComponent";
import { Notice } from "../../../shared/components/Notice";
import { linkedNodes, useGraph } from "../../../shared/hooks/useGraph";
import { AddNodeDialog } from "../components/AddNodeDialog";
import GraphComponent from "../components/GraphComponent";
import { NodePanel } from "../components/NodePanel";
import styles from "../styles/GraphPage.module.css";

function GraphPage() {
  const { graph, status, load, addNode, deleteNode } = useGraph();
  const [selectedId, setSelectedId] = useState(null);
  const [openDialog, setOpenDialog] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState("");

  const selected = graph.nodes.find((node) => node.id === selectedId);
  const hasNodes = status === "ready" && graph.nodes.length > 0;

  function select(id) {
    setNotice("");
    setSelectedId(id);
  }

  function closePanel() {
    setSelectedId(null);
    document.getElementById(`node-${selectedId}`)?.focus();
  }

  async function handleAdd(input) {
    const { node, failedLinks } = await addNode(input);
    setOpenDialog(null);
    select(node.id);
    if (failedLinks > 0) {
      setNotice(
        `The node was added, but ${failedLinks} of its ${input.linkIds.length} links could not be saved.`
      );
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteNode(selectedId);
      setOpenDialog(null);
      select(null);
    } catch (error) {
      console.error("Failed to delete the node:", error);
      setDeleteError("The node was not deleted. Check your connection and try again.");
    } finally {
      setDeleting(false);
    }
  }

  const addButton = (size) => (
    <Button variant="primary" size={size} onClick={() => setOpenDialog("add")}>
      Add node
    </Button>
  );

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.toolbar}>
          <h1 className={styles.title}>Your graph</h1>
          {hasNodes && addButton("md")}
        </div>

        {notice && (
          <div className={styles.notice}>
            <Notice>{notice}</Notice>
          </div>
        )}

        {hasNodes ? (
          <div className={styles.workspace}>
            <GraphComponent graph={graph} selectedId={selectedId} onSelect={select} />
            {selected && (
              <NodePanel
                node={selected}
                linked={linkedNodes(graph, selected.id)}
                onSelect={select}
                onDelete={() => {
                  setDeleteError("");
                  setOpenDialog("delete");
                }}
                onClose={closePanel}
              />
            )}
          </div>
        ) : (
          <GraphStatus status={status} onRetry={load} action={addButton("lg")} />
        )}
      </main>

      {openDialog === "add" && (
        <AddNodeDialog
          nodes={graph.nodes}
          onAdd={handleAdd}
          onClose={() => setOpenDialog(null)}
        />
      )}

      {openDialog === "delete" && selected && (
        <Dialog title="Delete this node?" onClose={() => setOpenDialog(null)}>
          <p className={styles.confirm}>
            “{selected.title || "Untitled"}” and its links will be deleted. This
            cannot be undone.
          </p>
          {deleteError && (
            <div className={styles.deleteError}>
              <Notice>{deleteError}</Notice>
            </div>
          )}
          <div className={dialogStyles.actions}>
            <Button size="lg" onClick={() => setOpenDialog(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger" size="lg" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete node"}
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

export default GraphPage;
