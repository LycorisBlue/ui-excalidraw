"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NewBoardPage() {
    const router = useRouter();

    useEffect(() => {
        let cancelled = false;

        (async () => {
            // scène minimale sérialisable (collaborators en Array pour la DB)
            const payload = {
                elements: [],
                appState: { collaborators: [] as any[] },
                files: {},
            };

            const res = await fetch("/api/boards", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const board = await res.json();
            if (!cancelled && board?.id) {
                router.replace(`/boards/${board.id}`);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [router]);

    return <div style={{ padding: 16 }}>Création du tableau…</div>;
}
