"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";

// Chargement dynamique pour éviter SSR `window is not defined`
const Excalidraw = dynamic(
    async () => (await import("@excalidraw/excalidraw")).Excalidraw,
    { ssr: false }
);

type Scene = {
    elements: any[];
    appState: any;
    files: Record<string, any>;
};

// ✅ Normalise une scène après JSON.parse (recrée Map pour collaborators)
function normalizeScene(scene: any): Scene {
    return {
        elements: scene?.elements ?? [],
        files: scene?.files ?? {},
        appState: {
            ...scene?.appState,
            collaborators: new Map(scene?.appState?.collaborators || []),
        },
    };
}

// ✅ Debounce helper
function debounce<T extends (...args: any[]) => void>(fn: T, delay: number) {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn(...args), delay);
    };
}

export default function ExcalidrawCanvas({ boardId }: { boardId?: string }) {
    const sceneRef = useRef<Scene | null>(null);
    const [initialData, setInitialData] = useState<Scene | null>(null);

    // 🔹 Charge les données depuis l’API
    useEffect(() => {
        if (!boardId) return;
        let cancelled = false;

        (async () => {
            const res = await fetch(`/api/boards/${boardId}`);
            if (!res.ok) return;
            const board = await res.json();

            if (!cancelled) {
                const data: Scene = normalizeScene(board?.data ?? {});
                sceneRef.current = data;
                setInitialData(data);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [boardId]);

    // 🔹 Autosave avec conversion `Map -> Array`
    const autosave = useMemo(
        () =>
            debounce(async (data: Scene) => {
                if (!boardId) return;

                const serializable = {
                    ...data,
                    appState: {
                        ...data.appState,
                        collaborators: Array.from(data.appState?.collaborators ?? []),
                    },
                };

                await fetch(`/api/boards/${boardId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(serializable),
                });
            }, 1500),
        [boardId]
    );

    if (!initialData) return <div>Chargement du tableau...</div>;

    return (
        <div style={{ height: "100vh" }}>
            <Excalidraw
                initialData={initialData}
                onChange={(elements, appState, files) => {
                    const scene: Scene = { elements, appState, files };
                    sceneRef.current = scene;
                    autosave(scene);
                }}
            />
        </div>
    );
}
