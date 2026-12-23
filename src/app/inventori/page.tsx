import { redirect } from "next/navigation";

export default async function InventoriPage({ searchParams }: PageProps<"/inventori">) {
  const { kategori } = await searchParams;
  redirect(
    typeof kategori === "string" ? `/?${new URLSearchParams({ kategori })}` : "/"
  );
}
