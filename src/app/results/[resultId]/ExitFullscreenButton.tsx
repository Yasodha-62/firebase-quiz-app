"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ExitFullscreenButton() {
  const handleExit = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch((err) => console.error(err));
    }
  };
  return (
    <Link href="/">
      <Button onClick={handleExit} className="w-full font-headline">
        Back to Home
      </Button>
    </Link>
  );
}
