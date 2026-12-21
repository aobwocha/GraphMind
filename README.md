# GraphMind

**Open the hood to your brain.** GraphMind is a web app that turns your notes into an interactive graph, so you can see how your ideas connect and hop from one to the next.

Built with **React**, **D3.js**, **Spring Boot**, **GraphQL** and **PostgreSQL**.

![The graph view in GraphMind. The node "Memory" is selected, its four linked nodes are highlighted, and its notes are open in a panel beside the graph.](docs/images/graph.png)

## Motivation

Why should ideas live in a list, when they don't come to you in one?

Why should only folders decide what a note belongs to?

Why should you have to open a note to find out what it relates to?

**GraphMind puts the connections first.** Every idea is a node, every relationship is a link you can see, and exploring a topic means following those links. You get the whole picture without the cognitive overload of a hundred open notes.

## Quick Start

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/), running
- Ports 5173, 8080 and 5432 free

### 1. Start the app

```bash
# Download the project
git clone https://github.com/aobwocha/GraphMind.git
cd GraphMind

# Create your settings file. You can change the database password in it.
cp .env.example .env

# Build and start the database, the API and the web app
docker compose up --build
```

The first start takes a few minutes while Docker downloads what it needs.

### 2. Create an account

Open [localhost:5173](http://localhost:5173), choose **Create an account**, then log in.

### 3. Add your first ideas

Choose **Add node**, write a title and some notes, and pick the nodes it links to.

### Stop and start again

```bash
# Stop the app and keep your data
docker compose stop

# Start it again
docker compose up -d
```

> **Note:** `docker compose down` removes the database container, and your nodes go with it.

## Usage

### Explore the graph

- **Select** a node to highlight what it links to and read its notes beside the graph.
- **Follow** a linked node from the panel to hop from idea to idea.
- **Drag** nodes to rearrange them, drag the background to move around, and scroll to zoom.
- **Fit** brings the whole graph back into view.

A node grows with its number of links, so your central ideas stand out. You can also use the keyboard: Tab moves between nodes, Enter opens one and Escape closes the panel.

### Scan everything in a table

The table lists every node with its notes and links. On a phone it becomes a simple list.

![The table view in GraphMind, with a row for each node that shows its title, notes, linked nodes and ID.](docs/images/table.png)

### Query it with GraphQL

The web app uses the same API that you can call yourself. Log in to get an access token:

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "YOUR_USERNAME", "password": "YOUR_PASSWORD"}'
```

Then send the `accessToken` with each request. This one finds nodes by title, with everything they link to:

```bash
curl -X POST http://localhost:8080/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"query": "{ searchNodes(titleQuery: \"memory\") { title connections { relationship { type } node { title } } } }"}'
```

| Operation | What it does |
| --- | --- |
| `node` | Gets one node by its ID |
| `searchNodes` | Finds nodes by part of their title |
| `addNode` | Adds a node |
| `linkNodes` | Links two nodes as `RELATED_TO`, `SUPPORTS`, `CONTRADICTS` or `INSPIRED_BY` |
| `deleteNode` | Deletes a node and its links |
| `deleteLink` | Deletes one link |

The web app creates `RELATED_TO` links. The other types are available through the API. The [full schema](backend/src/main/resources/graphql/schema.graphqls) documents every field.

### How it works

- **The graph is stored as an adjacency list.** Nodes and links are two PostgreSQL tables, and each link records its direction and type.
- **One GraphQL query loads the whole view.** The API returns each node with its links in both directions, so the graph and the table share the same request.
- **The layout untangles itself.** The D3 simulation settles before it is drawn, so the graph appears in place, with few crossed links.
- **Sessions renew themselves.** Access tokens last 15 minutes. When one expires, the app gets a new one and repeats the request. Each token carries its type, so a refresh token cannot be used to call the API.

All accounts on the same installation share one graph.

## Contributing

### Clone the repo

```bash
git clone https://github.com/aobwocha/GraphMind.git
cd GraphMind
cp .env.example .env
```

### Build and run

```bash
docker compose up --build
```

Changes in `frontend/` appear in the browser as you save. After a change in `backend/`, restart the API:

```bash
docker compose restart backend
```

### Run the test suite

```bash
# With the app running
docker compose exec backend ./gradlew test
```

### Submit a pull request

Fork the repo, make your change on a new branch, and open a pull request to the `dev/v1` branch. Found a bug? [Open an issue](https://github.com/aobwocha/GraphMind/issues).

GraphMind is available under the MIT License.
