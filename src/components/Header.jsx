// File: src/components/Header.jsx
"use client";

import React from "react";
import { useRouter } from "next/navigation";

export default function HeaderPage() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-zinc-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
        
        {/* Logo */}
        <div
          className="text-xl sm:text-2xl font-extrabold tracking-tight cursor-pointer"
          onClick={() => router.push("/")}
        >
          <span className="text-blue-600">FLP</span> Smart School
        </div>
      </div>
    </header>
  );
}
