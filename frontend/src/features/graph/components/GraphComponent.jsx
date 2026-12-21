import { useEffect, useRef } from "react";
import * as d3 from "d3";
import { Button } from "../../../shared/components/Button";
import { blobPath } from "../../../shared/helpers/blob";
import styles from "../styles/GraphComponent.module.css";

const LABEL_LENGTH = 20;
const LABEL_MIN_SCALE = 0.35;
// In screen pixels, because labels do not shrink with the graph.
const FIT_PADDING = 76;
// Room for the view buttons, below the graph.
const CONTROLS_HEIGHT = 56;

const shorten = (text) =>
  text.length > LABEL_LENGTH ? `${text.slice(0, LABEL_LENGTH - 1).trimEnd()}…` : text;

/** A node grows with its number of links, up to a limit. */
const radiusFor = (degree) => Math.min(20 + 6 * Math.sqrt(degree), 44);

function Graph({ graph, selectedId, onSelect }) {
  const svgRef = useRef(null);
  const canvasRef = useRef(null);
  const linkLayerRef = useRef(null);
  const nodeLayerRef = useRef(null);
  const nodesById = useRef(new Map());
  const view = useRef(null);
  const latest = useRef({});

  useEffect(() => {
    latest.current = { onSelect, selectedId };
  });

  // Zoom, pan and resize. Runs once.
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    const canvas = d3.select(canvasRef.current);
    // Follow the content until the person moves the view.
    let follow = true;

    const zoom = d3
      .zoom()
      .scaleExtent([0.1, 3])
      .on("zoom", ({ transform, sourceEvent }) => {
        if (sourceEvent) follow = false;
        canvas
          .attr("transform", transform)
          .style("--scale", transform.k)
          .classed(styles.far, transform.k < LABEL_MIN_SCALE);
      });
    svg.call(zoom).on("dblclick.zoom", null);

    const size = () => [svgRef.current.clientWidth, svgRef.current.clientHeight];

    function fit() {
      const nodes = [...nodesById.current.values()];
      const [width, fullHeight] = size();
      const height = fullHeight - CONTROLS_HEIGHT;
      if (!nodes.length || width <= 0 || height <= 0) return;
      const [left, right] = d3.extent(nodes, (d) => d.x);
      const [top, bottom] = d3.extent(nodes, (d) => d.y);
      const scale = Math.min(
        1.5,
        Math.max(width - 2 * FIT_PADDING, 0) / (right - left),
        Math.max(height - 2 * FIT_PADDING, 0) / (bottom - top)
      );
      svg.call(
        zoom.transform,
        d3.zoomIdentity
          .translate(width / 2, height / 2)
          .scale(Math.max(scale, 0.1))
          .translate(-(left + right) / 2, -(top + bottom) / 2)
      );
    }

    view.current = {
      fit() {
        follow = true;
        fit();
      },
      fitIfFollowing() {
        if (follow) fit();
      },
      zoomBy(factor) {
        follow = false;
        svg.call(zoom.scaleBy, factor);
      },
      /** Moves the view only if the node is outside it. */
      reveal(id) {
        const node = nodesById.current.get(id);
        if (!node) return;
        const [width, height] = size();
        const [x, y] = d3.zoomTransform(svgRef.current).apply([node.x, node.y]);
        if (x < 40 || y < 40 || x > width - 40 || y > height - 40) {
          svg.call(zoom.translateTo, node.x, node.y);
        }
      },
    };

    const observer = new ResizeObserver(() => {
      view.current.fitIfFollowing();
      view.current.reveal(latest.current.selectedId);
    });
    observer.observe(svgRef.current);
    return () => {
      observer.disconnect();
      svg.on(".zoom", null);
    };
  }, []);

  // Nodes, links and their layout. Runs when the graph changes.
  useEffect(() => {
    const isFirstLayout = nodesById.current.size === 0;
    const degree = d3.rollup(
      graph.links.flatMap((link) => [link.source, link.target]),
      (ends) => ends.length,
      (id) => id
    );

    // The simulation changes the objects that it gets, so give it copies and keep their positions.
    const nodes = graph.nodes.map((node) =>
      Object.assign(nodesById.current.get(node.id) || {}, node, {
        degree: degree.get(node.id) || 0,
        radius: radiusFor(degree.get(node.id) || 0),
      })
    );
    nodesById.current = new Map(nodes.map((node) => [node.id, node]));
    const links = graph.links
      .filter((l) => nodesById.current.has(l.source) && nodesById.current.has(l.target))
      .map((link) => ({ ...link }));

    const linkForce = d3.forceLink(links).id((d) => d.id).distance(130);
    const defaultLinkStrength = linkForce.strength();
    const simulation = d3
      .forceSimulation(nodes)
      .force("link", linkForce)
      .force("charge", d3.forceManyBody().strength(-1000))
      // A weak pull keeps nodes without links close to the rest.
      .force("x", d3.forceX().strength(0.06))
      .force("y", d3.forceY().strength(0.08))
      .stop();
    const collide = d3.forceCollide((d) => d.radius + 24);

    const line = d3
      .select(linkLayerRef.current)
      .selectAll("line")
      .data(links, (d) => d.id)
      .join("line");

    const drag = d3
      .drag()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    const node = d3
      .select(nodeLayerRef.current)
      .selectAll("g")
      .data(nodes, (d) => d.id)
      .join((enter) => {
        const group = enter.append("g").attr("tabindex", 0).attr("role", "button");
        group.append("title");
        group.append("circle").attr("class", styles.tapArea);
        group.append("path");
        group.append("text").attr("dy", "1.3em");
        return group;
      })
      .attr("class", styles.node)
      .attr("id", (d) => `node-${d.id}`)
      .attr("aria-label", (d) => `${d.title}, ${d.degree} ${d.degree === 1 ? "link" : "links"}`)
      .on("click", (event, d) => latest.current.onSelect(d.id))
      .on("keydown", (event, d) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        latest.current.onSelect(d.id);
      })
      .call(drag);
    node.select("title").text((d) => d.title);
    node.select("path").attr("d", (d) => blobPath(d.id, d.radius));
    node
      .select("text")
      .attr("y", (d) => d.radius)
      .text((d) => shorten(d.title || "Untitled"));

    function draw() {
      line
        .attr("x1", (d) => d.source.x)
        .attr("y1", (d) => d.source.y)
        .attr("x2", (d) => d.target.x)
        .attr("y2", (d) => d.target.y);
      node.attr("transform", (d) => `translate(${d.x}, ${d.y})`);
    }

    simulation.on("tick", draw);
    if (isFirstLayout) {
      // Settle before the first paint, so that the graph does not jump around while it loads.
      // Rigid links and late collisions let nodes pass each other, which untangles crossed links.
      const cooling = simulation.alphaDecay();
      linkForce.strength(1);
      simulation.alphaDecay(0).tick(200);
      linkForce.strength(defaultLinkStrength);
      simulation.alphaDecay(cooling).alpha(1).tick(200);
      simulation.force("collide", collide).alpha(0.3).tick(150);
      simulation.alpha(0);
      draw();
      view.current.fit();
    } else {
      simulation.on("end", () => view.current.fitIfFollowing());
      simulation.force("collide", collide).alpha(0.6).restart();
    }

    return () => simulation.stop();
  }, [graph]);

  // Highlights the selected node and what it is linked to.
  useEffect(() => {
    const near = new Set([selectedId]);
    d3.select(linkLayerRef.current)
      .selectAll("line")
      .classed(styles.active, (d) => {
        const isActive = d.source.id === selectedId || d.target.id === selectedId;
        if (isActive) near.add(d.source.id).add(d.target.id);
        return isActive;
      });
    d3.select(nodeLayerRef.current)
      .selectAll("g")
      .classed(styles.selected, (d) => d.id === selectedId)
      .classed(styles.faded, (d) => Boolean(selectedId) && !near.has(d.id))
      .attr("aria-pressed", (d) => d.id === selectedId);
    view.current.reveal(selectedId);
  }, [graph, selectedId]);

  return (
    <div className={styles.container}>
      <svg ref={svgRef} className={styles.svg} role="group" aria-label="Graph of your nodes">
        <g ref={canvasRef}>
          <g ref={linkLayerRef} className={styles.links} />
          <g ref={nodeLayerRef} />
        </g>
      </svg>
      <div className={styles.controls} role="group" aria-label="View">
        <Button aria-label="Zoom out" onClick={() => view.current.zoomBy(1 / 1.4)}>
          −
        </Button>
        <Button aria-label="Zoom in" onClick={() => view.current.zoomBy(1.4)}>
          +
        </Button>
        <Button onClick={() => view.current.fit()}>Fit</Button>
      </div>
    </div>
  );
}

export default Graph;
