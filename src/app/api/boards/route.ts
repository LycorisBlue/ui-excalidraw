import { NextResponse } from "next/server";
import { createBoard, listBoards } from "../../../../services/boards";

// GET /api/boards → liste les boards
export async function GET() {
  const boards = await listBoards();
  return NextResponse.json(boards);
}

// POST /api/boards → crée un board
export async function POST(req: Request) {
  const body = await req.json();
  const board = await createBoard(body);
  return NextResponse.json(board);
}
