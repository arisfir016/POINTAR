"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { clearSessions, listSessions, type SessionRecord } from "@/lib/client/session-storage";

export function SessionList() {
  const [sessions, setSessions] = React.useState<SessionRecord[]>([]);
  const [loaded, setLoaded] = React.useState(false);

  const refresh = React.useCallback(() => {
    listSessions()
      .then((rows) => setSessions(rows.slice(0, 10)))
      .catch(() => setSessions([]))
      .finally(() => setLoaded(true));
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  if (!loaded || sessions.length === 0) return null;

  return (
    <Card className="mt-8">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle>Analisis terakhir di perangkat ini</CardTitle>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void clearSessions().then(() => setSessions([]));
          }}
        >
          Hapus riwayat di perangkat ini
        </Button>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2">
          {sessions.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
              <div>
                <p className="font-medium text-foreground">{s.result.title}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(s.createdAt).toLocaleString("id-ID")} · {s.mode === "demo" ? "Mode demo" : "Live"}
                </p>
              </div>
              <Link
                href={`/analisis/${s.id}`}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Buka hasil
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
