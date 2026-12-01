"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { capture } from "./analytics";

export default function PageTracking() {
  const pathname = usePathname();
  useEffect(() => {
    capture({ event: "$pageview", $pathname: pathname });
  }, [pathname]);
  return null;
}
