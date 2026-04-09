import { pool } from "@/lib/db";


export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");

  // 📋 Lista de registros
  const entriesQuery = `
    SELECT 
      te.id,
      te.project_id,
      p.name as project_name,
      te.start_time,
      te.end_time,
      ROUND(EXTRACT(EPOCH FROM (te.end_time - te.start_time))) AS duration_seconds
    FROM time_entries te
    JOIN projects p ON p.id = te.project_id
    ${projectId ? "WHERE te.project_id = $1" : ""}
    ORDER BY te.start_time DESC
    LIMIT 50
  `;

  const entries = await pool.query(
    entriesQuery,
    projectId ? [projectId] : []
  );

  // 🧮 Total
  const totalQuery = `
    SELECT 
      ROUND(SUM(EXTRACT(EPOCH FROM (te.end_time - te.start_time)))) AS total_seconds
    FROM time_entries te
    ${projectId ? "WHERE te.project_id = $1" : ""}
  `;

  const total = await pool.query(
    totalQuery,
    projectId ? [projectId] : []
  );

  return Response.json({
    entries: entries.rows,
    total_seconds: total.rows[0].total_seconds ?? 0,
  });
}


export async function POST(req: Request) {
  const body = await req.json();

  const { projectId, startTime, endTime } = body;

  if (!projectId || !startTime || !endTime) {
    return new Response("Dados inválidos", { status: 400 });
  }

  await pool.query(
    `
    INSERT INTO time_entries (project_id, start_time, end_time)
    VALUES ($1, $2, $3)
    `,
    [projectId, startTime, endTime]
  );

  return Response.json({ success: true });
}