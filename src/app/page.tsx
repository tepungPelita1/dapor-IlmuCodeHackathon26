import { createClient } from "@/lib/supabase/server";
import { requireHousehold } from "@/lib/household";
import { logout } from "@/lib/auth-actions";
import { deleteItem, updateItemQuantity } from "@/lib/inventory-actions";
import AddItemForm from "./components/AddItemForm";
import BottomNav from "./components/BottomNav";
import type { Item } from "@/lib/types";

// this page always reads the auth session and inventory — dynamic by nature
export const instant = false;

export default async function HomePage() {
  const household = await requireHousehold();
  const supabase = await createClient();

  const { data: items } = await supabase
    .from("items")
    .select("*")
    .eq("household_id", household.id)
    .order("name");

  const list = (items ?? []) as Item[];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="px-4 pt-6 pb-4">
        <div className="mx-auto max-w-lg flex items-center justify-between">
          <div>
            <p className="text-xs text-neutral-400">Dapur</p>
            <h1 className="text-xl font-bold">{household.name}</h1>
          </div>
          <div className="text-right">
            <p className="text-xs text-neutral-400">Kod jemputan</p>
            <p className="font-mono font-bold tracking-widest text-orange-600">
              {household.invite_code}
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 pb-6">
        <div className="mx-auto max-w-lg space-y-4">
          <AddItemForm />

          {list.length === 0 ? (
            <p className="py-12 text-center text-sm text-neutral-400">
              Dapur masih kosong. Tambah barang secara manual, atau imbas resit
              anda.
            </p>
          ) : (
            <ul className="space-y-2">
              {list.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3"
                >
                  <form
                    action={updateItemQuantity}
                    className="flex items-center gap-1"
                  >
                    <input type="hidden" name="id" value={item.id} />
                    <input
                      type="hidden"
                      name="quantity"
                      value={Math.max(item.quantity - 1, 0)}
                    />
                    <button
                      type="submit"
                      aria-label="Kurangkan"
                      className="h-8 w-8 rounded-full bg-neutral-100 font-bold text-neutral-600 hover:bg-neutral-200"
                    >
                      −
                    </button>
                    <span className="min-w-10 text-center font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                  </form>
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium capitalize">
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {item.unit ?? "unit"}
                      {item.price != null
                        ? ` · RM${item.price.toFixed(2)}`
                        : ""}
                    </p>
                  </div>
                  <form action={updateItemQuantity}>
                    <input type="hidden" name="id" value={item.id} />
                    <input
                      type="hidden"
                      name="quantity"
                      value={item.quantity + 1}
                    />
                    <button
                      type="submit"
                      aria-label="Tambah"
                      className="h-8 w-8 rounded-full bg-neutral-100 font-bold text-neutral-600 hover:bg-neutral-200"
                    >
                      +
                    </button>
                  </form>
                  <form action={deleteItem}>
                    <input type="hidden" name="id" value={item.id} />
                    <button
                      type="submit"
                      aria-label="Padam"
                      className="h-8 w-8 rounded-full text-neutral-300 hover:text-red-500"
                    >
                      ✕
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}

          <form action={logout} className="pt-4 text-center text-xs text-neutral-300">
            <button type="submit" className="hover:text-neutral-500">
              Log keluar
            </button>
          </form>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
