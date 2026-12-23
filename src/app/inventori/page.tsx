import { redirect } from "next/navigation";

// the inventory moved to Utama; old links and bookmarks still land here
export const instant = false;

export default async function InventoriPage({ searchParams }: PageProps<"/inventori">) {
  const { kategori } = await searchParams;
  redirect(
    typeof kategori === "string" ? `/?${new URLSearchParams({ kategori })}` : "/"
  );
}
