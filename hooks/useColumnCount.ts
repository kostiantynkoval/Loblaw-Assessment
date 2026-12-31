"use client";

import { useEffect, useState } from "react";

export function getColumnCount(width: number): number {
  if (width < 640) {
    return 2;
  }
  if (width < 1024) {
    return 3;
  }
  return 4;
}

export function useColumnCount(): number {
  const [columns, setColumns] = useState(4);

  useEffect(() => {
    const update = () => {
      setColumns(getColumnCount(window.innerWidth));
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return columns;
}
