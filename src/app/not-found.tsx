import Link from "next/link";
import MessageScreen from "./components/MessageScreen";
import { buttonClass } from "./components/ui/Button";

export default function NotFound() {
  return (
    <MessageScreen
      art="/food/shallow-pan-of-food.png"
      title="Halaman ini tak ada dalam menu"
      body="Pautan mungkin tersilap, atau halaman ini sudah dipindahkan."
    >
      <Link href="/" className={buttonClass()}>
        Balik ke dapur
      </Link>
    </MessageScreen>
  );
}
