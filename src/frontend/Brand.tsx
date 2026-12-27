import { shapes, side } from "./mark";
export function Brand({ size = 80 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      role="img"
      aria-label="SSH95"
      viewBox={"0 0 " + side + " " + side}
      shapeRendering="crispEdges"
      style={{ flexShrink: 0 }}
    >
      {shapes.map(([c, d]) => (
        <path key={c} fill={c} d={d} />
      ))}
    </svg>
  );
}
