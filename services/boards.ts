/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from "./db";

export type ExcalidrawScene = {
  elements: any[];
  appState?: Record<string, any>;
  files?: Record<string, any>;
};

export async function createBoard(initial?: Partial<ExcalidrawScene>) {
  const data = {
    elements: initial?.elements ?? [],
    appState: initial?.appState ?? {},
    files: initial?.files ?? {},
  };
  // On stocke la scène telle quelle dans JSONB
  const board = await prisma.board.create({
    data: { data },
  });
  return board; // { id, data, createdAt, updatedAt }
}

export async function getBoard(id: string) {
  return prisma.board.findUnique({ where: { id } });
}

export async function listBoards(limit = 20) {
  return prisma.board.findMany({
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
}

/**
 * Autosave: remplace la scène complète par la dernière version.
 * Côté client, on fera un debounce pour éviter de spammer la DB.
 */
export async function updateBoard(id: string, scene: ExcalidrawScene) {
  return prisma.board.update({
    where: { id },
    data: { data: scene },
  });
}

export async function deleteBoard(id: string) {
  await prisma.board.delete({ where: { id } });
  return { id };
}
