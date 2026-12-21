import * as d3 from "d3";

/** Draws the rounded, uneven outline of a node. The same seed always gives the same shape. */
export function blobPath(seed, radius) {
  const anchors = 9;
  let state = 7;
  for (const char of String(seed)) state = (state * 31 + char.charCodeAt(0)) % 2147483647;

  const points = d3.range(anchors).map((i) => {
    state = (state * 48271) % 2147483647;
    const distance = radius * (0.92 + 0.16 * (state / 2147483647));
    const angle = (i / anchors) * Math.PI * 2;
    return [distance * Math.cos(angle), distance * Math.sin(angle)];
  });

  return d3.line().curve(d3.curveCatmullRomClosed)(points);
}
