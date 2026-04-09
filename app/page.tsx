"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";

type Project = {
  id: number;
  name: string;
};

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState<number | null>(null);

  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsed, setElapsed] = useState(0);

  // carregar projetos
  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then(setProjects);
  }, []);

  // cronômetro
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning) {
      interval = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning]);

  function formatTime(seconds: number) {
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");

    return `${h}:${m}:${s}`;
  }

  const handleStart = () => {
    if (!projectId) {
      toast.error("Selecione um projeto");
      return;
    }

    setStartTime(new Date());
    setElapsed(0);
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleResume = () => {
    setIsRunning(true);
  };

  const handleSave = async () => {
    if (!startTime || !projectId) return;

    await fetch("/api/time-entry", {
      method: "POST",
      body: JSON.stringify({
        projectId,
        startTime,
        endTime: new Date(),
      }),
    });

    toast.success("Tempo salvo com sucesso!");

    // reset
    setIsRunning(false);
    setElapsed(0);
    setStartTime(null);
    setProjectId(null);
  };

  return (
    <main className="w-full flex justify-center">
    <div className="w-full max-w-xl bg-white p-6 rounded-2xl shadow-md space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Time Tracker</h1>

        <a
          href="/relatorio"
          className="text-sm text-blue-600 hover:underline"
        >
          Ver relatório →
        </a>
      </div>

      {/* Select de projeto */}
     <select
        className="w-full border border-gray-300 bg-white text-gray-900 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        value={projectId ?? ""}
        onChange={(e) => setProjectId(Number(e.target.value))}
      >
        <option value="">Selecione um projeto</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      {/* Área do timer */}
      {projectId && (
        <div className="border p-4 rounded space-y-4">
          {!startTime && (
            <button
              onClick={handleStart}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition"
            >
              ▶️ Iniciar
            </button>
          )}

          {startTime && (
            <>
              <div className="text-4xl font-mono text-center tracking-widest">
                {formatTime(elapsed)}
              </div>

              <div className="flex gap-2 justify-center">
                {isRunning ? (
                  <button
                    onClick={handlePause}
                    className="bg-yellow-400 hover:bg-yellow-500 text-white px-4 py-2 rounded-lg transition"
                  >
                    ⏸️ Parar
                  </button>
                ) : (
                  <button
                    onClick={handleResume}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
                  >
                    ▶️ Continuar
                  </button>
                )}

                <button
                  onClick={handleSave}
                  className="bg-gray-800 hover:bg-black text-white px-4 py-2 rounded-lg transition"
                >
                  💾 Salvar
                </button>
              </div>
            </>
          )}
        </div>
      )}
      </div>
    </main>
  );
}