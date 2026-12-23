import Image from "next/image";
import { foodArt } from "@/lib/food-art";
import { categoryOf } from "@/lib/categories";

/** 3D food illustration. Pass an item `name`, or `src` for a fixed picture. */
export function FoodArt({
  name,
  src,
  size,
  className = "",
}: {
  name?: string;
  src?: string;
  size: number;
  className?: string;
}) {
  return (
    <Image
      src={src ?? foodArt(name ?? "")}
      alt=""
      width={size}
      height={size}
      className={`shrink-0 object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Small pastel square with the item's illustration, for list rows. */
export function FoodTile({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-sm ${categoryOf(name).tile}`}
      style={{ width: size, height: size }}
    >
      <FoodArt name={name} size={Math.round(size * 0.68)} />
    </span>
  );
}
