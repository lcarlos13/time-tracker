"use client";

import { useEffect, useState } from "react";

type Project = {
  id: number;
  name: string;
};

type Entry = {
  id: number;
  project_name: string;
  start_time: string;
  end_time: string;
  duration_seconds: number;
};


function formatSeconds(seconds: number) {
  if (!seconds) return "00:00:00";

  const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");

  return `${h}:${m}:${s}`;
}


export default function Relatorio() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState<number | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [total, setTotal] = useState<number>(0);

  // carregar projetos
  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then(setProjects);
  }, []);

  // carregar relatório
  useEffect(() => {
    let url = "/api/time-entry";
    if (projectId) url += `?projectId=${projectId}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setEntries(data.entries);
        setTotal(data.total_seconds ?? 0);
      });
  }, [projectId]);

  return (
    <main className="w-full flex justify-center">
      <div className="w-full max-w-4xl bg-white p-6 rounded-2xl shadow-md space-y-6">
        <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Relatório</h1>

            <a
                href="/"
                className="text-sm text-blue-600 hover:underline"
            >
                ← Voltar
            </a>
        </div>

        {/* Filtro */}
        <select
          className="w-full border border-gray-300 p-2 rounded-lg"
          value={projectId ?? ""}
          onChange={(e) =>
            setProjectId(e.target.value ? Number(e.target.value) : null)
          }
        >
          <option value="">Todos os projetos</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        {/* Total */}
        <div className="bg-blue-50 rounded-xl p-6 text-center">
          <p className="text-sm text-gray-500">Total de horas</p>
          <p className="text-4xl font-mono tracking-widest">{formatSeconds(total)}</p>
        </div>
        {/* Tabela */}
        <div className="overflow-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="text-left border-b">
                <th className="p-2">Projeto</th>
                <th className="p-2">Início</th>
                <th className="p-2">Fim</th>
                <th className="p-2">Duração</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">{e.project_name}</td>
                  <td className="p-2">
                    {new Date(e.start_time).toLocaleString()}
                  </td>
                  <td className="p-2">
                    {new Date(e.end_time).toLocaleString()}
                  </td>
                  <td className="p-2 font-mono">{formatSeconds(e.duration_seconds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}