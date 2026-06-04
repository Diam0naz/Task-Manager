"use client";

import { useState } from "react";
import { getContract, Task, PriorityLabel, Priority } from "@/lib/contract";
import { PencilSimple, Trash, Check, X, Calendar, User, ArrowCounterClockwise, CircleNotch } from "@phosphor-icons/react";

interface Props {
  task: Task;
  connectedAddress: string;
  onRefresh: () => void;
}

const priorityConfig: Record<Priority, { bg: string; border: string; text: string; label: string }> = {
  0: { bg: "bg-emerald-950/30", border: "border-emerald-500/10", text: "text-emerald-400", label: "Low" },
  1: { bg: "bg-amber-950/30", border: "border-amber-500/10", text: "text-amber-400", label: "Medium" },
  2: { bg: "bg-rose-950/30", border: "border-rose-500/10", text: "text-rose-400", label: "High" },
};

const inputClass =
  "w-full bg-[#0f1117] border border-purple-950/40 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all font-mono";

export default function TaskCard({ task, connectedAddress, onRefresh }: Props) {
  const [editing, setEditing] = useState(false);
  const [newTitle, setNewTitle] = useState(task.title);
  const [newDesc, setNewDesc] = useState(task.description);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOwner = task.owner.toLowerCase() === connectedAddress.toLowerCase();
  const deadlineDate = task.deadline > BigInt(0)
    ? new Date(Number(task.deadline) * 1000).toLocaleDateString()
    : null;
  const priority = task.priority as Priority;
  const pc = priorityConfig[priority] || priorityConfig[0];

  async function handleToggle() {
    try {
      setLoading(true);
      const contract = await getContract(true);
      const tx = await contract.toggleCompletion(task.id);
      await tx.wait();
      onRefresh();
    } catch (err: any) {
      setError(err.reason ?? err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate() {
    try {
      setLoading(true);
      const contract = await getContract(true);
      const tx = await contract.updateTask(task.id, newTitle, newDesc);
      await tx.wait();
      setEditing(false);
      onRefresh();
    } catch (err: any) {
      setError(err.reason ?? err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this task? This cannot be undone.")) return;
    try {
      setLoading(true);
      const contract = await getContract(true);
      const tx = await contract.deleteTask(task.id);
      await tx.wait();
      onRefresh();
    } catch (err: any) {
      setError(err.reason ?? err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`bg-[#13131a]/40 backdrop-blur-xl rounded-2xl p-5 space-y-4 border-l-4 transition-all duration-300 ${
        task.completed
          ? "border-l-emerald-500/50 opacity-60 hover:opacity-80"
          : "border-l-purple-500 hover:border-l-purple-400 shadow-md hover:shadow-purple-950/20"
      } border border-purple-500/10 relative overflow-hidden`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {editing ? (
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className={inputClass}
            />
          ) : (
            <h3 className={`font-semibold text-base truncate ${task.completed ? "line-through text-slate-500" : "text-slate-100"}`}>
              {task.title}
            </h3>
          )}
        </div>

        <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider whitespace-nowrap border ${pc.bg} ${pc.border} ${pc.text}`}>
          {pc.label}
        </span>
      </div>

      {editing ? (
        <textarea
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          rows={2}
          className={`${inputClass} resize-none`}
        />
      ) : (
        task.description && (
          <p className="text-sm text-slate-400 line-clamp-2 min-h-[40px]">{task.description}</p>
        )
      )}

      <div className="flex items-center justify-between text-[11px] text-slate-500/70 border-t border-purple-950/20 pt-3 flex-wrap gap-2">
        <span className="text-purple-400/50 font-bold font-mono">#{task.id.toString()}</span>
        
        <div className="flex items-center gap-3">
          {deadlineDate && (
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-purple-500/50" />
              <span>{deadlineDate}</span>
            </span>
          )}
          
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-purple-500/50" />
            <span>{task.owner.slice(0, 6)}…{task.owner.slice(-4)}</span>
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-red-950/20 border border-red-500/20 text-red-300 text-xs px-3 py-2 rounded-lg flex items-center gap-1.5 font-mono">
          <span>{error}</span>
        </div>
      )}

      {isOwner && (
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleToggle}
            disabled={loading}
            className={`flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-xl border transition-all cursor-pointer font-semibold uppercase tracking-wider ${
              task.completed
                ? "border-amber-500/20 text-amber-400 bg-amber-950/10 hover:bg-amber-950/20"
                : "border-emerald-500/20 text-emerald-400 bg-emerald-950/10 hover:bg-emerald-950/20"
            }`}
          >
            {loading ? (
              <CircleNotch className="w-3.5 h-3.5 animate-spin" />
            ) : task.completed ? (
              <>
                <ArrowCounterClockwise className="w-3.5 h-3.5 font-bold" />
                <span>Undo</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5 font-bold" />
                <span>Done</span>
              </>
            )}
          </button>

          {editing ? (
            <>
              <button
                onClick={handleUpdate}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-xl bg-purple-600 text-white hover:bg-purple-500 transition-all cursor-pointer font-semibold uppercase tracking-wider"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-xl border border-purple-950/40 text-slate-400 hover:bg-[#13131a] transition-all cursor-pointer font-semibold uppercase tracking-wider"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditing(true)}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-xl border border-purple-500/20 text-purple-400 bg-purple-950/10 hover:bg-purple-950/20 transition-all cursor-pointer font-semibold uppercase tracking-wider"
              >
                <PencilSimple className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={handleDelete}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-xl border border-red-950 text-red-400 bg-red-950/10 hover:bg-red-950/30 transition-all cursor-pointer font-semibold uppercase tracking-wider"
              >
                <Trash className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

