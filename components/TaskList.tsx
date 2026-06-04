"use client";

import { useEffect, useState } from "react";
import { getContract, Task } from "@/lib/contract";
import TaskCard from "./TaskCard";
import { Folder, User, CheckSquare, CircleNotch, Wind } from "@phosphor-icons/react";

interface Props {
  connectedAddress: string;
  refreshTrigger: number;
}

const filters = [
  { key: "all", label: "All", Icon: Folder },
  { key: "mine", label: "Mine", Icon: User },
  { key: "completed", label: "Done", Icon: CheckSquare },
] as const;

export default function TaskList({ connectedAddress, refreshTrigger }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "mine" | "completed">("all");

  async function fetchTasks() {
    try {
      setLoading(true);
      const contract = await getContract();
      const raw = await contract.getAllTasks();
      setTasks([...raw] as Task[]);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, [refreshTrigger]);

  const filtered = tasks.filter((t) => {
    if (filter === "mine") return t.owner.toLowerCase() === connectedAddress.toLowerCase();
    if (filter === "completed") return t.completed;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="text-base font-bold text-purple-100 uppercase tracking-wider">
          Tasks{" "}
          <span className="text-xs font-normal text-purple-400/60 font-mono">({filtered.length})</span>
        </h2>

        <div className="flex gap-2 text-xs">
          {filters.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all cursor-pointer font-semibold uppercase tracking-wider text-xs ${
                filter === key
                  ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-900/30"
                  : "bg-[#13131a]/40 text-purple-300/70 border border-purple-950/40 hover:border-purple-500/30 hover:text-purple-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-purple-300/40 bg-[#13131a]/20 border border-purple-950/20 rounded-2xl">
          <CircleNotch className="w-8 h-8 animate-spin mx-auto mb-3 text-purple-500" />
          <p className="font-mono text-sm">Loading tasks from the ledger…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-purple-300/40 bg-[#13131a]/20 border border-purple-950/20 rounded-2xl">
          <Wind className="w-8 h-8 mx-auto mb-3 text-purple-500/50" />
          <p className="font-mono text-sm">No tasks found. Create one above.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {filtered.map((task) => (
            <TaskCard
              key={task.id.toString()}
              task={task}
              connectedAddress={connectedAddress}
              onRefresh={fetchTasks}
            />
          ))}
        </div>
      )}
    </div>
  );
}

