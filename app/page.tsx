"use client";

import { useState, useEffect } from "react";
import { useUser, SignInButton, UserButton } from "@clerk/nextjs";
import { supabase } from "../lib/supabase";

export default function Home() {
  const { user, isLoaded } = useUser();

  const [tasks, setTasks] = useState<string[]>(["", "", ""]);
  const [mustWin, setMustWin] = useState("");
  const [notes, setNotes] = useState("");
  const [mood, setMood] = useState("");
  const [streak, setStreak] = useState(0);
  const [lastSaved, setLastSaved] = useState("");
  const [completedToday, setCompletedToday] = useState(false);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const today = new Date().toDateString();

  // RESET STATE ON USER CHANGE
  useEffect(() => {
    if (!user?.id) return;

    setTasks(["", "", ""]);
    setMustWin("");
    setNotes("");
    setMood("");
    setStreak(0);
    setLastSaved("");
    setCompletedToday(false);
    setHistory([]);
  }, [user?.id]);

  // LOAD DATA
  useEffect(() => {
    const loadData = async () => {
      if (!user?.id) return;

      setLoading(true);

      const { data } = await supabase
        .from("daily_reset")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (data) {
        setTasks(JSON.parse(data.tasks || '["","",""]'));
        setMustWin(data.must_win || "");
        setNotes(data.notes || "");
        setMood(data.mood || "");
        setStreak(data.streak || 0);
        setLastSaved(data.last_saved || "");
        setHistory(data.history || []);

        if (data.last_saved === today) {
          setCompletedToday(true);
        }
      }

      setLoading(false);
    };

    loadData();
  }, [user?.id]);

  // AUTO RESET
  useEffect(() => {
    if (!lastSaved) return;
    if (lastSaved !== today) setCompletedToday(false);
  }, [lastSaved]);

  // SAVE
  const saveDay = async () => {
    if (!user?.id) return;

    let newStreak = streak;

    if (!lastSaved) newStreak = 1;
    else {
      const last = new Date(lastSaved);
      const diffDays = Math.floor(
        (new Date().getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === 1) newStreak++;
      else if (diffDays > 1) newStreak = 1;
    }

    const newHistory = [...history, today].slice(-30);

    const { error } = await supabase
      .from("daily_reset")
      .upsert(
        {
          user_id: user.id,
          tasks: JSON.stringify(tasks),
          must_win: mustWin,
          notes,
          mood,
          streak: newStreak,
          last_saved: today,
          history: newHistory,
        },
        { onConflict: "user_id" }
      );

    if (error) {
      console.log("❌ SAVE ERROR:", error);
      return;
    }

    setStreak(newStreak);
    setLastSaved(today);
    setCompletedToday(true);
    setHistory(newHistory);
  };

  // ANALYTICS
  const completionRate = Math.round((history.length / 30) * 100);
  const totalDays = history.length;
  const consistency = Math.round((history.length / 7) * 100);

  // CALENDAR
  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toDateString());
    }
    return days;
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Daily Reset 🔥</h1>
        {user ? <UserButton /> : <SignInButton />}
      </div>

      {!user && <p>Please login</p>}

      {user && loading && <p>Loading...</p>}

      {user && !loading && (
        <div className="space-y-6">

          {/* STREAK */}
          <div className="bg-white/5 p-5 rounded-2xl text-center">
            <h2 className="text-4xl font-bold">{streak} 🔥</h2>
            <p className="text-green-400">
              {streak > 0 && `You're on a ${streak} day streak`}
            </p>
          </div>

          {/* DASHBOARD */}
          <div className="bg-white/5 p-5 rounded-2xl grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-sm text-gray-400">30d Rate</p>
              <h2 className="text-xl font-bold">{completionRate}%</h2>
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Days</p>
              <h2 className="text-xl font-bold">{totalDays}</h2>
            </div>
            <div>
              <p className="text-sm text-gray-400">Consistency</p>
              <h2 className="text-xl font-bold">{consistency}%</h2>
            </div>
          </div>

          {/* CALENDAR */}
          <div className="bg-white/5 p-5 rounded-2xl">
            <h2 className="mb-3">Last 7 Days</h2>
            <div className="flex justify-between">
              {getLast7Days().map((day) => (
                <div key={day} className="text-center">
                  <p className="text-xs">
                    {new Date(day).toLocaleDateString("en-US", {
                      weekday: "short",
                    })}
                  </p>
                  <p className="text-xl">
                    {history.includes(day) ? "✅" : "❌"}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* TASKS */}
          <div className="bg-white/5 p-5 rounded-2xl space-y-2">
            <h2>Top 3 Tasks</h2>
            {tasks.map((task, i) => (
              <input
                key={i}
                value={task}
                onChange={(e) => {
                  const copy = [...tasks];
                  copy[i] = e.target.value;
                  setTasks(copy);
                }}
                className="w-full p-3 bg-black rounded-xl"
              />
            ))}
          </div>

          {/* MUST WIN */}
          <input
            value={mustWin}
            onChange={(e) => setMustWin(e.target.value)}
            className="w-full p-3 bg-black rounded-xl"
            placeholder="Must Win"
          />

          {/* NOTES */}
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-3 bg-black rounded-xl h-24"
            placeholder="Notes"
          />

          {/* MOOD */}
          <div className="flex gap-3 text-2xl">
            {["🙂", "😐", "😞", "😤", "😴"].map((m) => (
              <button
                key={m}
                onClick={() => setMood(m)}
                className={`p-2 rounded-xl ${
                  mood === m ? "bg-purple-600" : "bg-gray-800"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* SAVE */}
          <button
            onClick={saveDay}
            disabled={completedToday}
            className={`w-full py-3 rounded-2xl font-semibold ${
              completedToday
                ? "bg-gray-700"
                : "bg-gradient-to-r from-purple-600 to-pink-500"
            }`}
          >
            {completedToday ? "Day Locked ✅" : "Lock In Day 🔒"}
          </button>

        </div>
      )}
    </div>
  );
}
