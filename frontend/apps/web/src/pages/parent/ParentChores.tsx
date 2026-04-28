import {
  useGetApiChores as useChoresQuery,
  usePostApiChores as useCreateChoreMutation,
  useDeleteApiChoresId as useDeleteChoreMutation,
} from "@choremon/api";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function ParentChores() {
  const { data: chores = [], isLoading: _isLoading } = useChoresQuery();
  const createChore = useCreateChoreMutation();
  const deleteChore = useDeleteChoreMutation();
  const [isCreating, setIsCreating] = useState(false);
  const [newChore, setNewChore] = useState({
    name: "",
    description: "",
    pointValue: 10,
    difficulty: 1,
    repeatSchedule: "None",
  });

  useEffect(() => {
    // data is fetched by React Query hook automatically
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createChore.mutateAsync({
        data: {
          ...newChore,
          description: newChore.description || null,
          assignToChildIds: [],
          dueDate: null,
        },
      });
      toast.success("Chore created successfully");
      setIsCreating(false);
      setNewChore({
        name: "",
        description: "",
        pointValue: 10,
        difficulty: 1,
        repeatSchedule: "None",
      });
    } catch (err: any) {
      toast.error("Failed to create chore");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this chore?")) return;
    try {
      await deleteChore.mutateAsync({ id });
      toast.success("Chore deleted");
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">Manage Chores</h1>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="parent-btn-primary"
        >
          <Plus size={20} /> New Chore
        </button>
      </div>

      {isCreating && (
        <div className="parent-card p-6 bg-blue-50/50 border-blue-200">
          <h2 className="text-lg font-bold mb-4">Create New Chore Template</h2>
          <form className="space-y-4" onSubmit={handleCreate}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Chore Name
                </label>
                <input
                  required
                  type="text"
                  className="mt-1 parent-input bg-white"
                  value={newChore.name}
                  onChange={(e) =>
                    setNewChore({ ...newChore, name: e.target.value })
                  }
                  placeholder="e.g. Wash Dishes"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Points Value
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  className="mt-1 parent-input bg-white"
                  value={newChore.pointValue}
                  onChange={(e) =>
                    setNewChore({
                      ...newChore,
                      pointValue: parseInt(e.target.value),
                    })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700">
                  Description
                </label>
                <input
                  type="text"
                  className="mt-1 parent-input bg-white"
                  value={newChore.description}
                  onChange={(e) =>
                    setNewChore({ ...newChore, description: e.target.value })
                  }
                  placeholder="Optional instructions..."
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="parent-btn-outline"
              >
                Cancel
              </button>
              <button type="submit" className="parent-btn-primary">
                Save Chore
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="parent-card overflow-hidden">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm font-medium">
              <th className="px-6 py-4">Chore</th>
              <th className="px-6 py-4">Points</th>
              <th className="px-6 py-4">Difficulty</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {chores.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-12 text-center text-slate-500"
                >
                  No chores created. Create one to get started!
                </td>
              </tr>
            ) : (
              chores.map((chore: any) => (
                <tr key={chore.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">
                      {chore.name}
                    </div>
                    {chore.description && (
                      <div className="text-sm text-slate-500 truncate max-w-xs">
                        {chore.description}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-bold text-amber-600">
                    +{chore.pointValue}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    Level {chore.difficulty}
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors bg-white border border-slate-200 rounded-lg">
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(chore.id)}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors bg-white border border-slate-200 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
