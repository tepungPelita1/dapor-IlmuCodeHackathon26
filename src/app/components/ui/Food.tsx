import Container from "../pantry/Container";
import Scene, { sceneOf } from "../pantry/Scene";
import { lookOfArt } from "@/lib/pantry-art";

type StockProps = {
  /** Pass the stock to draw the container only as full as it is. */
  quantity?: number;
  unit?: string | null;
  /** items.full_quantity */
  full?: number | null;
};

/** An item in its container by `name`, or a fixed picture by `src`. */
export function FoodArt({
  name,
  src,
  size,
  className = "",
  ...stock
}: StockProps & {
  name?: string;
  src?: string;
  size: number;
  className?: string;
}) {
  if (!src) return <Container name={name} size={size} className={className} {...stock} />;
  const art = src.slice(src.lastIndexOf("/") + 1, -".png".length);
  const scene = sceneOf(art);
  return scene ? (
    <Scene scene={scene} size={size} className={className} />
  ) : (
    <Container look={lookOfArt(art)} size={size} className={className} {...stock} />
  );
}

/** The same drawing in a fixed square, so names line up in list rows. */
export function FoodTile({
  name,
  size = 44,
  ...stock
}: StockProps & { name: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <Container name={name} size={size} {...stock} />
    </span>
  );
}
