import { apiClient } from "./client";

async function graphql(query, variables) {
  const { data } = await apiClient.post("/graphql", { query, variables });
  if (data.errors) throw new Error(data.errors[0].message);
  return data.data;
}

/** Loads every node, and each link once. */
export async function fetchGraph() {
  const { searchNodes } = await graphql(`
    query {
      searchNodes(titleQuery: "") {
        id
        title
        description
        connections {
          relationship { id from { id } to { id } }
        }
      }
    }
  `);

  // The API returns a link from both of its ends.
  const links = new Map();
  for (const node of searchNodes) {
    for (const { relationship } of node.connections || []) {
      links.set(relationship.id, {
        id: relationship.id,
        source: relationship.from.id,
        target: relationship.to.id,
      });
    }
  }

  return {
    nodes: searchNodes.map(({ id, title, description }) => ({ id, title, description })),
    links: [...links.values()],
  };
}

export async function addNode(input) {
  const { addNode } = await graphql(
    `
      mutation AddNode($title: String!, $description: String!) {
        addNode(input: { title: $title, description: $description }) {
          id
          title
          description
        }
      }
    `,
    input
  );
  return addNode;
}

export async function linkNodes(fromId, toId) {
  const { linkNodes } = await graphql(
    `
      mutation LinkNodes($fromId: ID!, $toId: ID!, $type: RelationshipType!) {
        linkNodes(input: { fromNodeId: $fromId, toNodeId: $toId, type: $type }) {
          id
        }
      }
    `,
    { fromId, toId, type: "RELATED_TO" }
  );
  return { id: linkNodes.id, source: fromId, target: toId };
}

export function deleteNode(id) {
  return graphql(`mutation DeleteNode($id: ID!) { deleteNode(id: $id) }`, { id });
}
