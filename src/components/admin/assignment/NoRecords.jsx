"use client";

import { Inbox } from "lucide-react";
import React from "react";

export default function NoRecords({ label }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-500">
      <div className="mb-3">
        <Inbox size={64} strokeWidth={1} className="opacity-60" />
      </div>
      <p className="text-sm">{label}</p>
    </div>
  );
}
