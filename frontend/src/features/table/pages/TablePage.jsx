import { Button } from "../../../shared/components/Button";
import { GraphStatus } from "../../../shared/components/GraphStatus";
import { Navbar } from "../../../shared/components/NavbarComponent";
import { linkedNodes, useGraph } from "../../../shared/hooks/useGraph";
import styles from "../styles/TablePage.module.css";

function TablePage() {
  const { graph, status, load } = useGraph();
  const { nodes } = graph;

  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <h1 className={styles.title}>Your nodes</h1>

        {status === "ready" && nodes.length > 0 ? (
          // The roles keep the table readable to screen readers when it becomes a list on phones.
          <table className={styles.table} role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader">Title</th>
                <th role="columnheader">Notes</th>
                <th role="columnheader">Linked nodes</th>
                <th role="columnheader" className={styles.id}>
                  ID
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {nodes.map((node) => {
                const linked = linkedNodes(graph, node.id);
                return (
                  <tr key={node.id} role="row">
                    <td role="cell" className={styles.name}>
                      {node.title || "Untitled"}
                    </td>
                    <td role="cell">
                      <div className={styles.notes}>{node.description || "No notes"}</div>
                    </td>
                    <td role="cell" data-label="Linked to: ">
                      {linked.length === 0
                        ? "None"
                        : linked.map((other) => other.title || "Untitled").join(", ")}
                    </td>
                    <td role="cell" className={styles.id} data-label="ID ">
                      {node.id}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <GraphStatus
            status={status}
            onRetry={load}
            action={
              <Button variant="primary" size="lg" to="/graphview">
                Open your graph
              </Button>
            }
          />
        )}
      </main>
    </>
  );
}

export default TablePage;
