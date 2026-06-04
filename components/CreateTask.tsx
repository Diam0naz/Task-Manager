"use client";

import { useState } from "react";
import { getContract, Priority } from "@/lib/contract";
import { Plus, Calendar, Flag, WarningCircle, CircleNotch } from "@phosphor-icons/react";

interface Props {
  onCreated: () => void;
}

export default function CreateTask({ onCreated }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<Priority>(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setLoading(true);
      setError(null);
      const contract = await getContract(true);

      const deadlineTs = deadline
        ? Math.floor(new Date(deadline).getTime() / 1000)
        : 0;

      const tx = await contract.createTask(title, description, deadlineTs, priority);
      await tx.wait();

      setTitle("");
      setDescription("");
      setDeadline("");
      setPriority(0);
      onCreated();
    } catch (err: any) {
      setError(err.reason ?? err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full bg-[#13131a]/80 border border-purple-950/40 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 transition-all";

  return (
    <form onSubmit={handleSubmit} className="bg-[#13131a]/40 backdrop-blur-xl border border-purple-500/10 rounded-2xl p-6 space-y-5 shadow-2xl shadow-purple-950/10 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />
      <h2 className="text-sm font-bold text-purple-100 flex items-center gap-2 uppercase tracking-wider">
        <Plus className="w-4 h-4 text-purple-400" />
        <span>New Task</span>
      </h2>

      <div className="space-y-4">
        <input
          type="text"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputClass}
          required
        />

        <textarea
          placeholder="Add a description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={`${inputClass} resize-none`}
        />

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="text-xs text-purple-300/60 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400/80" />
              <span>Deadline</span>
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex-1">
            <label className="text-xs text-purple-300/60 mb-1.5 flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5 text-purple-400/80" />
              <span>Priority</span>
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value) as Priority)}
              className={inputClass}
            >
              <option value={0} className="bg-[#13131a] text-slate-200">Low</option>
              <option value={1} className="bg-[#13131a] text-slate-200">Medium</option>
              <option value={2} className="bg-[#13131a] text-slate-200">High</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-950/20 border border-red-500/20 text-red-300 text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
          <WarningCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !title.trim()}
        className="w-full relative group overflow-hidden bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white py-3 rounded-xl text-sm font-semibold shadow-lg shadow-purple-950/40 hover:shadow-purple-500/20 active:scale-99 disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
      >
        {loading ? (
          <>
            <CircleNotch className="w-4 h-4 animate-spin text-white" />
            <span>Creating…</span>
          </>
        ) : (
          <>
            <Plus className="w-4 h-4 text-white" />
            <span>Create Task</span>
          </>
        )}
      </button>
    </form>
  );
}

