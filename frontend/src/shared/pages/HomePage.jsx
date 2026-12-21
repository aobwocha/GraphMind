import { Button } from "../components/Button";
import { Navbar } from "../components/NavbarComponent";
import { blobPath } from "../helpers/blob";
import { useAuth } from "../hooks/useAuth";
import styles from "./HomePage.module.css";

const ideas = [
  { title: "Memory", x: 250, y: 190, r: 46 },
  { title: "Sleep", x: 110, y: 95, r: 32 },
  { title: "Learning", x: 400, y: 100, r: 38 },
  { title: "Focus", x: 395, y: 305, r: 32 },
  { title: "Habits", x: 120, y: 310, r: 28 },
];
const links = [[0, 1], [0, 2], [0, 3], [0, 4], [2, 3]];

function SampleGraph() {
  return (
    <svg className={styles.sample} viewBox="50 40 410 335" aria-hidden="true">
      {links.map(([from, to]) => (
        <line
          key={`${from}-${to}`}
          x1={ideas[from].x}
          y1={ideas[from].y}
          x2={ideas[to].x}
          y2={ideas[to].y}
        />
      ))}
      {ideas.map((idea) => (
        <g key={idea.title} transform={`translate(${idea.x}, ${idea.y})`}>
          <path d={blobPath(idea.title, idea.r)} />
          <text y={idea.r + 22}>{idea.title}</text>
        </g>
      ))}
    </svg>
  );
}

function HomePage() {
  const { isAuthorized } = useAuth();

  return (
    <>
      <Navbar />
      <main className={styles.home}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Open the hood to your brain</h1>
          <p className={styles.subtitle}>
            Write down your ideas, link the ones that relate, and explore how
            they connect.
          </p>
          <div className={styles.actions}>
            {isAuthorized ? (
              <Button variant="primary" size="lg" to="/graphview">
                Open your graph
              </Button>
            ) : (
              <>
                <Button variant="primary" size="lg" to="/register">
                  Create an account
                </Button>
                <Button size="lg" to="/login">
                  Log in
                </Button>
              </>
            )}
          </div>
        </div>
        <SampleGraph />
      </main>
    </>
  );
}

export default HomePage;
