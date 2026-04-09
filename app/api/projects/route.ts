import { pool } from "@/lib/db";

export async function GET() {
  const result = await pool.query(
    "SELECT * FROM projects ORDER BY name ASC"
  );

  return Response.json(result.rows);
}