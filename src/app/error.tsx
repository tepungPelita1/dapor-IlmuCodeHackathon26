"use client"; // error boundaries must be Client Components

import { useEffect } from "react";
import MessageScreen from "./components/MessageScreen";
import Button from "./components/ui/Button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessageScreen
      art="/food/cooking.png"
      title="Ada yang terhangus sikit"
      body="Halaman ini tak dapat dibuka sekarang. Semak internet anda, kemudian cuba lagi."
    >
      <Button onClick={() => retry()}>Cuba lagi</Button>
      <Button
        variant="ghost"
        // a full reload also clears whatever broke in the client
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        onClick={() => window.location.assign("/")}
      >
        Balik ke dapur
      </Button>
    </MessageScreen>
  );
}
