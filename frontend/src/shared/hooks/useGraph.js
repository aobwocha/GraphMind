import { useCallback, useEffect, useState } from "react";
import * as api from "../helpers/api/nodes";

/** The nodes linked to `id`, in either direction, each listed once. */
export function linkedNodes({ nodes, links }, id) {
  const ids = new Set();
  for (const { source, target } of links) {
    if (source === id) ids.add(target);
    if (target === id) ids.add(source);
  }
  ids.delete(id);
  return nodes.filter((node) => ids.has(node.id));
}

export function useGraph() {
  const [graph, setGraph] = useState({ nodes: [], links: [] });
  const [status, setStatus] = useState("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      setGraph(await api.fetchGraph());
      setStatus("ready");
    } catch (error) {
      console.error("Failed to load the graph:", error);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /** Adds a node and its links. A failed link does not undo the node, so the result counts them. */
  async function addNode({ title, description, linkIds }) {
    const node = await api.addNode({ title, description });
    const results = await Promise.allSettled(
      linkIds.map((id) => api.linkNodes(node.id, id))
    );
    const links = results.filter((r) => r.status === "fulfilled").map((r) => r.value);

    setGraph((prev) => ({
      nodes: [...prev.nodes, node],
      links: [...prev.links, ...links],
    }));
    return { node, failedLinks: results.length - links.length };
  }

  async function deleteNode(id) {
    await api.deleteNode(id);
    setGraph((prev) => ({
      nodes: prev.nodes.filter((node) => node.id !== id),
      links: prev.links.filter((link) => link.source !== id && link.target !== id),
    }));
  }

  return { graph, status, load, addNode, deleteNode };
}
