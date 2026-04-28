import { useAuthStore } from "@/store/authStore";
import {
  useGetApiChildrenMeProgress as useChildProgressQuery,
  useGetApiChoresToday as useChoresTodayQuery,
  usePostApiChoresAssignedIdComplete as useCompleteChoreMutation,
} from "@choremon/api";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CircleDashed, Gift, LogOut, Medal } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function KidDashboard() {
  const { data: progress } = useChildProgressQuery();
  const { data: choresToday = [] } = useChoresTodayQuery();
  const completeChore = useCompleteChoreMutation();
  const { logout } = useAuthStore();
  const [completingId, setCompletingId] = useState<number | null>(null);

  useEffect(() => {
    // data is fetched by React Query
  }, []);

  const handleComplete = async (assignedChoreId: number) => {
    setCompletingId(assignedChoreId);
    try {
      await completeChore.mutateAsync({
        id: assignedChoreId,
        data: { imageUrl: null },
      });
      toast.success("Chore submitted! Waiting for approval.");
      setTimeout(() => {
        setCompletingId(null);
      }, 1000);
    } catch (err: any) {
      toast.error("Failed to submit chore");
      setCompletingId(null);
    }
  };

  const pendingCount = choresToday.filter((c) => c.status === "Pending").length;
  const progressPercent =
    choresToday.length === 0
      ? 0
      : ((choresToday.length - pendingCount) / choresToday.length) * 100;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header with Gradient */}
      <div className="bg-linear-to-brrom-[#2563EB] to-[#7C3AED] rounded-b-4xl pt-12 pb-6 px-6 text-white shadow-lg relative overflow-hidden">
        {/* Top Header Row */}
        <div className="flex justify-between items-center relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-full border-2 border-white/40 flex items-center justify-center font-bold text-2xl backdrop-blur-md">
              👦
            </div>
            <div>
              <p className="text-white/80 text-sm font-medium">
                Level {progress?.level || 1}
              </p>
              <h2 className="text-2xl font-bold tracking-wide">Awesome!</h2>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              onClick={logout}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors backdrop-blur-md"
            >
              <LogOut size={18} className="text-white" />
            </button>
            <div className="bg-white/20 px-3 py-1.5 rounded-full border border-white/30 backdrop-blur-md flex items-center gap-1">
              <span className="text-amber-400 font-bold text-lg">💰</span>
              <span className="font-extrabold text-kid-primary tracking-wide bg-white px-2 rounded-full text-sm">
                {progress?.totalPoints || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Circular Nav Tabs */}
        <div className="flex justify-center gap-6 mt-8 relative z-10">
          <div className="flex flex-col items-center gap-2 group cursor-pointer">
            <div className="w-16 h-16 rounded-full bg-white text-[#2563EB] flex items-center justify-center shadow-lg transform group-hover:scale-105 transition-all">
              <Medal size={30} className="stroke-[2.5]" />
            </div>
            <span className="font-bold text-sm tracking-widest text-white drop-shadow-sm">
              QUESTS
            </span>
          </div>
          <div className="flex flex-col items-center gap-2 group cursor-pointer opacity-70 hover:opacity-100 transition-opacity">
            <div className="w-16 h-16 rounded-full bg-white/20 text-white flex items-center justify-center shadow-md border border-white/30 transform group-hover:scale-105 transition-all">
              <Gift size={30} className="stroke-2" />
            </div>
            <span className="font-bold text-sm tracking-widest text-white/90">
              REWARDS
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-5 mt-6 pb-8">
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-xl font-extrabold text-[#1F2937]">
            Today's Quests
          </h3>
          <span className="text-sm font-bold text-[#2563EB]">
            {Math.round(progressPercent)}% Done
          </span>
        </div>

        {/* Progress Bar under header */}
        <div className="bg-gray-200 h-2.5 w-full rounded-full overflow-hidden mb-6">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-[#2563EB] h-full rounded-full"
          />
        </div>

        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence>
            {choresToday.filter((c) => c.status === "Pending").length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-2xl p-8 text-center shadow-sm border border-slate-100 flex flex-col items-center"
              >
                <span className="text-6xl mb-4">🏆</span>
                <h3 className="text-xl font-bold text-[#1F2937]">
                  All quests complete!
                </h3>
                <p className="text-slate-500 mt-2 text-sm">
                  Come back tomorrow for more XP.
                </p>
              </motion.div>
            ) : (
              choresToday
                .filter((c) => c.status === "Pending")
                .map((chore: any) => (
                  <motion.div
                    key={chore.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4 group"
                  >
                    {/* Icon Circle */}
                    <div className="w-12 h-12 bg-[#EFF6FF] rounded-full flex items-center justify-center shrink-0">
                      <span className="text-2xl">🧹</span>
                    </div>

                    {/* Details */}
                    <div className="flex-1">
                      <h3 className="text-base font-bold text-[#1F2937] leading-tight">
                        {chore.choreName}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-bold text-kid-primary bg-amber-100 px-2 py-0.5 rounded-full">
                          +{chore.pointValue} PTS
                        </span>
                        <span className="text-xs text-slate-400 truncate max-w-25">
                          {chore.description || "Complete this task"}
                        </span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => handleComplete(chore.id)}
                      disabled={completingId === chore.id}
                      className="w-12 h-12 rounded-full flex items-center justify-center bg-[#2563EB] text-white font-bold shadow-md transform hover:scale-105 active:scale-95 disabled:opacity-50 transition-all shrink-0"
                    >
                      {completingId === chore.id ? (
                        <CircleDashed size={20} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={24} />
                      )}
                    </button>
                  </motion.div>
                ))
            )}
          </AnimatePresence>

          {/* Submitted Chores */}
          {choresToday
            .filter((c) => c.status !== "Pending")
            .map((chore: any) => (
              <motion.div
                key={chore.id}
                layout
                className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex items-center gap-4 opacity-70 grayscale-[0.5]"
              >
                <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center shrink-0 text-slate-400">
                  <CheckCircle2 size={28} />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-slate-600 line-through decoration-slate-400">
                    {chore.choreName}
                  </h3>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    {chore.status}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-400 opacity-60">
                  +{chore.pointValue} PTS
                </div>
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  );
}
