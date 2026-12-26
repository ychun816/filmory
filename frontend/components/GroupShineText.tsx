"use client";

import { useEffect } from "react";
import { groupShineText } from "@/app/utils/createShineText";

export default function GroupShineText() {
  useEffect(() => {
    groupShineText();
  }, []);

  return null;
}
