"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { api, getStoredToken, UserProfile } from "@/lib/api";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  scheduledDay: string;
}

export function ModulePlaceholder({
  title,
  description,
  scheduledDay,
}: ModulePlaceholderProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    api.me().then(setUser).catch(() => router.replace("/login"));
  }, [router]);

  return (
    <AppShell userName={user?.full_name} userEmail={user?.email}>
      <div className="max-w-4xl mx-auto">
        <div className="rounded-2xl border border-slate-800 bg-[#0c142a] p-8">
          <span className="inline-block px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium">
            {scheduledDay}
          </span>
          <h1 className="mt-4 text-2xl font-semibold text-white">{title}</h1>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">{description}</p>
        </div>
      </div>
    </AppShell>
  );
}
