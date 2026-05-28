import { MathFigureSpec } from "./types";

export function validateFigureSpec(figure: MathFigureSpec | null): {
  ok: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!figure) {
    return { ok: false, errors: ["figure is null"], warnings };
  }

  if (figure.kind === "geometry2d") {
    const pointNames = new Set(Object.keys(figure.points ?? {}));

    if (pointNames.size === 0) {
      errors.push("No points defined");
    }

    for (const [a, b] of figure.segments ?? []) {
      if (!pointNames.has(a)) errors.push(`Segment endpoint "${a}" not in points`);
      if (!pointNames.has(b)) errors.push(`Segment endpoint "${b}" not in points`);
    }

    for (const [name, [x, y]] of Object.entries(figure.points ?? {})) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        errors.push(`Point "${name}" has non-finite coordinates`);
      }
    }

    if (!figure.segments?.length) {
      warnings.push("No segments defined");
    }
  }

  if (figure.kind === "solid3d") {
    const { solidType } = figure;

    if (solidType === "cube" || solidType === "cuboid") {
      if (!figure.width  || !Number.isFinite(figure.width)  || figure.width  <= 0) errors.push("width must be a positive number");
      if (!figure.height || !Number.isFinite(figure.height) || figure.height <= 0) errors.push("height must be a positive number");
      if (!figure.depth  || !Number.isFinite(figure.depth)  || figure.depth  <= 0) errors.push("depth must be a positive number");
    }

    if (solidType === "prism") {
      if (!figure.base?.sides || figure.base.sides < 3)   errors.push("prism base.sides must be >= 3");
      if (!figure.base?.edge  || figure.base.edge  <= 0)  errors.push("prism base.edge must be positive");
      if (!figure.height      || figure.height      <= 0) errors.push("prism height must be positive");
    }

    if (solidType === "pyramid") {
      if (!figure.height || figure.height <= 0) errors.push("pyramid height must be positive");
    }

    if (solidType === "cylinder" || solidType === "cone") {
      if (!figure.radius || figure.radius <= 0) errors.push("radius must be positive");
      if (!figure.height || figure.height <= 0) errors.push("height must be positive");
    }

    if (solidType === "sphere") {
      if (!figure.radius || figure.radius <= 0) errors.push("radius must be positive");
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}
