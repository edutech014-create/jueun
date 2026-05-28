import { MathFigureSpec } from "./types";

export function buildFallbackFigureFromText(text: string): MathFigureSpec | null {
  if (/(직육면체|cuboid)/i.test(text))
    return {
      kind: "solid3d", solidType: "cuboid",
      width: 5, depth: 3, height: 4,
      view: { projection: "oblique", hiddenLineStyle: "dashed" },
    };

  if (/(정육면체|cube)/i.test(text))
    return {
      kind: "solid3d", solidType: "cube",
      width: 4, depth: 4, height: 4,
      view: { projection: "oblique", hiddenLineStyle: "dashed" },
    };

  if (/(삼각기둥|triangular\s*prism)/i.test(text))
    return {
      kind: "solid3d", solidType: "prism",
      base: { type: "regular", sides: 3, edge: 4 }, height: 6,
      view: { projection: "oblique", hiddenLineStyle: "dashed" },
    };

  if (/(사각기둥|quadrangular\s*prism)/i.test(text))
    return {
      kind: "solid3d", solidType: "prism",
      base: { type: "regular", sides: 4, edge: 4 }, height: 6,
      view: { projection: "oblique", hiddenLineStyle: "dashed" },
    };

  if (/(삼각뿔|triangular\s*pyramid)/i.test(text))
    return {
      kind: "solid3d", solidType: "pyramid",
      base: { type: "regular", sides: 3, edge: 4 }, height: 5,
      view: { projection: "oblique", hiddenLineStyle: "dashed" },
    };

  if (/(사각뿔|quadrangular\s*pyramid)/i.test(text))
    return {
      kind: "solid3d", solidType: "pyramid",
      base: { type: "regular", sides: 4, edge: 4 }, height: 5,
      view: { projection: "oblique", hiddenLineStyle: "dashed" },
    };

  if (/(원기둥|cylinder)/i.test(text))
    return {
      kind: "solid3d", solidType: "cylinder",
      radius: 3, height: 5,
      view: { projection: "oblique", hiddenLineStyle: "dashed" },
    };

  if (/(원뿔|cone)/i.test(text))
    return {
      kind: "solid3d", solidType: "cone",
      radius: 3, height: 5,
      view: { projection: "oblique", hiddenLineStyle: "dashed" },
    };

  if (/(삼각형|triangle)/i.test(text))
    return {
      kind: "geometry2d", figureType: "triangle",
      points: { A: [0, 0], B: [4, 0], C: [2, 3] },
      segments: [["A", "B"], ["B", "C"], ["C", "A"]],
    };

  if (/(직사각형|rectangle)/i.test(text))
    return {
      kind: "geometry2d", figureType: "quadrilateral",
      points: { A: [0, 0], B: [5, 0], C: [5, 3], D: [0, 3] },
      segments: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]],
    };

  if (/(사각형|정사각형|quadrilateral|square)/i.test(text))
    return {
      kind: "geometry2d", figureType: "quadrilateral",
      points: { A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4] },
      segments: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]],
    };

  return null;
}
