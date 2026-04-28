import { useAuthStore } from "@/store/authStore";
import { useGetApiChildren } from "@choremon/api";
import { CheckCircle, Clock } from "lucide-react";

export default function ParentDashboard() {
  const { data, isLoading } = useGetApiChildren();
  const { user } = useAuthStore();

  return isLoading ? (
    <>Loading...</>
  ) : (
    <div className="space-y-8 font-inter">
      {/* Welcome Plate */}
      <div>
        <h1 className="text-4xl font-extrabold text-[#1F2937] tracking-tight">
          Welcome back, {user?.displayName}!
        </h1>
        <p className="text-slate-500 mt-2 text-lg">
          Here's your family overview for today.
        </p>
      </div>

      {/* Family Overview Large Feature Card */}
      <div className="bg-[#2563EB] rounded-3xl8 text-white shadow-xl flex flex-col md:flex-row justify-between items-center bg-linear-to-br from-[#2563EB] to-[#1e40af] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />

        <div className="z-10 text-center md:text-left mb-6 md:mb-0">
          <h2 className="text-white/80 font-medium text-lg uppercase tracking-wide">
            Overall Activity
          </h2>
          <p className="text-5xl font-extrabold mt-2">12 Chores Done</p>
          <p className="text-blue-200 mt-2">
            Great job keeping the family on track.
          </p>
        </div>

        <div className="flex gap-4 z-10 w-full md:w-auto">
          <div className="flex-1 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center content-center flex flex-col items-center">
            <Clock size={28} className="text-amber-300 mb-2" />
            <span className="text-2xl font-bold">0</span>
            <span className="text-xs text-white/70 uppercase">Pending</span>
          </div>
          <div className="flex-1 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center content-center flex flex-col items-center">
            <CheckCircle size={28} className="text-green-300 mb-2" />
            <span className="text-2xl font-bold">0</span>
            <span className="text-xs text-white/70 uppercase">Approved</span>
          </div>
        </div>
      </div>

      {/* Children Progress and Activity */}
      <div>
        <h2 className="text-2xl font-bold text-[#1F2937] mb-6">
          Children Progress
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data?.map((child) => (
            <div
              key={child.id}
              className="bg-white rounded-[20px] p-6 shadow-sm border border-slate-100 flex flex-col gap-5"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-[#EFF6FF] text-[#2563EB] rounded-full flex items-center justify-center text-2xl font-bold">
                    👦
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#1F2937] text-xl">
                      {child.displayName}
                    </h3>
                    <p className="text-sm font-medium text-slate-500 mt-0.5">
                      Level {child.level} • {child.totalPoints} pts
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-1 text-kid-primary bg-amber-50 px-3 py-1 rounded-full">
                    <span className="font-bold text-lg">
                      {child.currentDailyStreak}
                    </span>
                    <span>🔥</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F5F5F5] rounded-full h-3 w-full overflow-hidden mt-1">
                <div
                  className="bg-[#2563EB] h-full rounded-full transition-all duration-1000"
                  style={{ width: `${child?.currentXP ?? 1 % 100}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-bold text-slate-400 -mt-2">
                <span>Current XP: {child?.currentXP ?? 0}</span>
                <span>{100 - (10 % 100)} XP to Next Level</span>
              </div>
            </div>
          ))}
          {data?.length === 0 && (
            <div className="col-span-full parent-card p-12 text-center text-slate-500 border-dashed">
              No children added yet. Add a child to get started!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
