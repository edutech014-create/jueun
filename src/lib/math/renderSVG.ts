import { MathFigureSpec, Geometry2DFigureSpec, Solid3DFigureSpec } from "./types";

const PAD = 40;
const FONT = 14;

export function renderSVGFigure(spec: MathFigureSpec): string {
  if (spec.kind === "geometry2d") return renderSVG2D(spec);
  if (spec.kind === "solid3d")    return renderSVG3D(spec);
  throw new Error("Unsupported figure kind");
}

// ─── 2D ──────────────────────────────────────────────────────────────────────

function renderSVG2D(spec: Geometry2DFigureSpec): string {
  const pts = spec.points;
  const xs = Object.values(pts).map(([x]) => x);
  const ys = Object.values(pts).map(([, y]) => y);

  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const W = maxX - minX || 1;
  const H = maxY - minY || 1;

  const svgW = W * 60 + PAD * 2;
  const svgH = H * 60 + PAD * 2;

  function tx(x: number) { return ((x - minX) / W) * (svgW - PAD * 2) + PAD; }
  function ty(y: number) { return svgH - PAD - ((y - minY) / H) * (svgH - PAD * 2); }

  const lines: string[] = [];

  for (const [a, b] of spec.segments) {
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    lines.push(`<line x1="${tx(ax).toFixed(1)}" y1="${ty(ay).toFixed(1)}" x2="${tx(bx).toFixed(1)}" y2="${ty(by).toFixed(1)}" stroke="black" stroke-width="1.5"/>`);
  }

  for (const [name, [x, y]] of Object.entries(pts)) {
    lines.push(`<circle cx="${tx(x).toFixed(1)}" cy="${ty(y).toFixed(1)}" r="2" fill="black"/>`);
    lines.push(`<text x="${(tx(x) + 6).toFixed(1)}" y="${(ty(y) - 6).toFixed(1)}" font-size="${FONT}" font-family="serif" font-style="italic">${name}</text>`);
  }

  for (const m of spec.measurements ?? []) {
    if (m.label && m.type === "length" && m.target.includes("-")) {
      const [a, b] = m.target.split("-");
      if (pts[a] && pts[b]) {
        const mx = (tx(pts[a][0]) + tx(pts[b][0])) / 2;
        const my = (ty(pts[a][1]) + ty(pts[b][1])) / 2;
        lines.push(`<text x="${mx.toFixed(1)}" y="${(my - 8).toFixed(1)}" font-size="${FONT - 2}" text-anchor="middle" font-family="serif">${m.label}</text>`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">\n${lines.join("\n")}\n</svg>`;
}

// ─── 3D oblique projection ────────────────────────────────────────────────────

type Vec3 = [number, number, number];

function projectOblique([x, y, z]: Vec3): [number, number] {
  const a = Math.PI / 4;
  return [x + z * Math.cos(a) * 0.6, y + z * Math.sin(a) * 0.45];
}

function renderSVG3D(spec: Solid3DFigureSpec): string {
  const { vertices, edges, labels } = buildSolidGeometry(spec);

  const projected = new Map<string, [number, number]>();
  for (const [id, v] of Object.entries(vertices)) {
    projected.set(id, projectOblique(v));
  }

  const xs = [...projected.values()].map(([x]) => x);
  const ys = [...projected.values()].map(([, y]) => y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const W = maxX - minX || 1;
  const H = maxY - minY || 1;

  const SCALE = 50;
  const svgW = W * SCALE + PAD * 2;
  const svgH = H * SCALE + PAD * 2;

  function tx(x: number) { return ((x - minX) / W) * (svgW - PAD * 2) + PAD; }
  function ty(y: number) { return svgH - PAD - ((y - minY) / H) * (svgH - PAD * 2); }

  const lines: string[] = [];

  for (const edge of edges) {
    const a = projected.get(edge.from), b = projected.get(edge.to);
    if (!a || !b) continue;
    const dash = edge.hidden ? 'stroke-dasharray="5,3"' : "";
    lines.push(`<line x1="${tx(a[0]).toFixed(1)}" y1="${ty(a[1]).toFixed(1)}" x2="${tx(b[0]).toFixed(1)}" y2="${ty(b[1]).toFixed(1)}" stroke="black" stroke-width="1.5" ${dash}/>`);
  }

  for (const { id, text, anchor } of labels ?? []) {
    const p = projected.get(id);
    if (!p) continue;
    const offset = anchor === "left" ? -10 : anchor === "right" ? 10 : 0;
    const yOff   = anchor === "above" ? -10 : anchor === "below" ? 14 : 4;
    lines.push(`<text x="${(tx(p[0]) + offset).toFixed(1)}" y="${(ty(p[1]) + yOff).toFixed(1)}" font-size="${FONT}" font-family="serif" font-style="italic" text-anchor="${anchor === "left" ? "end" : "start"}">${text}</text>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW.toFixed()}" height="${svgH.toFixed()}" viewBox="0 0 ${svgW.toFixed()} ${svgH.toFixed()}">\n${lines.join("\n")}\n</svg>`;
}

// ─── Solid geometry builders ──────────────────────────────────────────────────

type EdgeDef = { from: string; to: string; hidden?: boolean };
type LabelDef = { id: string; text: string; anchor: string };
type SolidGeometry = {
  vertices: Record<string, Vec3>;
  edges: EdgeDef[];
  labels?: LabelDef[];
};

function buildSolidGeometry(spec: Solid3DFigureSpec): SolidGeometry {
  switch (spec.solidType) {
    case "cube":
    case "cuboid":
      return buildCuboidGeometry(spec);
    case "prism":
      return buildPrismGeometry(spec);
    default:
      return buildCuboidGeometry({ ...spec, width: 4, depth: 3, height: 4 });
  }
}

function buildCuboidGeometry(spec: Solid3DFigureSpec): SolidGeometry {
  const w = spec.width  ?? 4;
  const d = spec.depth  ?? 3;
  const h = spec.height ?? 4;

  const vertices: Record<string, Vec3> = {
    A: [0, 0, 0], B: [w, 0, 0], C: [w, h, 0], D: [0, h, 0],
    E: [0, 0, d], F: [w, 0, d], G: [w, h, d], H: [0, h, d],
  };

  const edges: EdgeDef[] = [
    { from: "A", to: "B" }, { from: "B", to: "C" },
    { from: "C", to: "D" }, { from: "D", to: "A" },
    { from: "B", to: "F" }, { from: "C", to: "G" },
    { from: "D", to: "H" }, { from: "F", to: "G" },
    { from: "G", to: "H" },
    { from: "A", to: "E", hidden: true },
    { from: "E", to: "F", hidden: true },
    { from: "E", to: "H", hidden: true },
  ];

  const labels: LabelDef[] = [
    { id: "A", text: "A", anchor: "left"  },
    { id: "B", text: "B", anchor: "right" },
    { id: "C", text: "C", anchor: "right" },
    { id: "D", text: "D", anchor: "left"  },
  ];

  return { vertices, edges, labels };
}

function buildPrismGeometry(spec: Solid3DFigureSpec): SolidGeometry {
  const edge = spec.base?.edge ?? 4;
  const h    = spec.height ?? 6;
  const ht   = (Math.sqrt(3) * edge) / 2;

  const vertices: Record<string, Vec3> = {
    A: [0,    0, 0],
    B: [edge, 0, 0],
    C: [edge / 2, ht, 0],
    D: [0,    0, h],
    E: [edge, 0, h],
    F: [edge / 2, ht, h],
  };

  const edges: EdgeDef[] = [
    { from: "A", to: "B" }, { from: "B", to: "C" }, { from: "C", to: "A" },
    { from: "D", to: "E" }, { from: "E", to: "F" }, { from: "F", to: "D" },
    { from: "A", to: "D", hidden: true },
    { from: "B", to: "E" },
    { from: "C", to: "F" },
  ];

  const labels: LabelDef[] = [
    { id: "A", text: "A", anchor: "left"  },
    { id: "B", text: "B", anchor: "right" },
    { id: "C", text: "C", anchor: "above" },
    { id: "D", text: "D", anchor: "left"  },
    { id: "E", text: "E", anchor: "right" },
    { id: "F", text: "F", anchor: "above" },
  ];

  return { vertices, edges, labels };
}
