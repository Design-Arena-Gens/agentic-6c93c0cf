"use client";

import { useState, useEffect } from "react";
import { format, differenceInDays, startOfDay } from "date-fns";

type DayLog = {
  date: string;
  training: "DONE" | "FAIL" | null;
  trainingMinutes?: number;
  deepWorkMinutes: number;
  waterLiters: number;
  creatine: "TAKEN" | "MISSED" | null;
  screenTime: number;
  noFapStatus: "CLEAN" | "SLIP" | null;
  sleepHours: number;
};

type UserConfig = {
  startDate: string;
  sleepTime: string;
  trainingType: string;
};

export default function Home() {
  const [started, setStarted] = useState(false);
  const [config, setConfig] = useState<UserConfig | null>(null);
  const [logs, setLogs] = useState<DayLog[]>([]);
  const [currentDay, setCurrentDay] = useState(1);
  const [activeView, setActiveView] = useState<"dashboard" | "log" | "report">("dashboard");

  const [sleepTime, setSleepTime] = useState("");
  const [trainingType, setTrainingType] = useState("");

  const [logForm, setLogForm] = useState({
    training: null as "DONE" | "FAIL" | null,
    trainingMinutes: 0,
    deepWorkMinutes: 0,
    waterLiters: 0,
    creatine: null as "TAKEN" | "MISSED" | null,
    screenTime: 0,
    noFapStatus: null as "CLEAN" | "SLIP" | null,
    sleepHours: 0,
  });

  useEffect(() => {
    const savedConfig = localStorage.getItem("agentic-config");
    const savedLogs = localStorage.getItem("agentic-logs");

    if (savedConfig) {
      const cfg = JSON.parse(savedConfig);
      setConfig(cfg);
      setStarted(true);

      const daysPassed = differenceInDays(startOfDay(new Date()), startOfDay(new Date(cfg.startDate))) + 1;
      setCurrentDay(Math.min(daysPassed, 30));
    }

    if (savedLogs) {
      setLogs(JSON.parse(savedLogs));
    }
  }, []);

  const startProtocol = () => {
    if (!sleepTime || !trainingType) {
      alert("Fill all fields.");
      return;
    }

    const cfg: UserConfig = {
      startDate: new Date().toISOString(),
      sleepTime,
      trainingType,
    };

    setConfig(cfg);
    setStarted(true);
    setCurrentDay(1);
    localStorage.setItem("agentic-config", JSON.stringify(cfg));
  };

  const submitLog = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    const existingIndex = logs.findIndex((l) => l.date === today);

    const newLog: DayLog = {
      date: today,
      ...logForm,
    };

    let updatedLogs;
    if (existingIndex >= 0) {
      updatedLogs = [...logs];
      updatedLogs[existingIndex] = newLog;
    } else {
      updatedLogs = [...logs, newLog];
    }

    setLogs(updatedLogs);
    localStorage.setItem("agentic-logs", JSON.stringify(updatedLogs));

    setLogForm({
      training: null,
      trainingMinutes: 0,
      deepWorkMinutes: 0,
      waterLiters: 0,
      creatine: null,
      screenTime: 0,
      noFapStatus: null,
      sleepHours: 0,
    });

    alert("Log submitted.");
  };

  const calculateCompliance = () => {
    if (logs.length === 0) return 0;

    let totalChecks = 0;
    let passedChecks = 0;

    logs.forEach((log) => {
      totalChecks += 7;

      if (log.training === "DONE") passedChecks++;
      if (log.deepWorkMinutes >= 100) passedChecks++;
      if (log.waterLiters >= 3) passedChecks++;
      if (log.creatine === "TAKEN") passedChecks++;
      if (log.screenTime <= 2.5) passedChecks++;
      if (log.noFapStatus === "CLEAN") passedChecks++;
      if (log.sleepHours >= 7.5) passedChecks++;
    });

    return totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 0;
  };

  const getWeakestHabit = () => {
    const habits = {
      training: 0,
      deepWork: 0,
      water: 0,
      creatine: 0,
      screenTime: 0,
      noFap: 0,
      sleep: 0,
    };

    logs.forEach((log) => {
      if (log.training === "DONE") habits.training++;
      if (log.deepWorkMinutes >= 100) habits.deepWork++;
      if (log.waterLiters >= 3) habits.water++;
      if (log.creatine === "TAKEN") habits.creatine++;
      if (log.screenTime <= 2.5) habits.screenTime++;
      if (log.noFapStatus === "CLEAN") habits.noFap++;
      if (log.sleepHours >= 7.5) habits.sleep++;
    });

    const entries = Object.entries(habits);
    entries.sort((a, b) => a[1] - b[1]);
    return entries[0]?.[0] || "none";
  };

  const getStrongestHabit = () => {
    const habits = {
      training: 0,
      deepWork: 0,
      water: 0,
      creatine: 0,
      screenTime: 0,
      noFap: 0,
      sleep: 0,
    };

    logs.forEach((log) => {
      if (log.training === "DONE") habits.training++;
      if (log.deepWorkMinutes >= 100) habits.deepWork++;
      if (log.waterLiters >= 3) habits.water++;
      if (log.creatine === "TAKEN") habits.creatine++;
      if (log.screenTime <= 2.5) habits.screenTime++;
      if (log.noFapStatus === "CLEAN") habits.noFap++;
      if (log.sleepHours >= 7.5) habits.sleep++;
    });

    const entries = Object.entries(habits);
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0]?.[0] || "none";
  };

  const getConsecutiveFailures = () => {
    let consecutive = 0;
    const sortedLogs = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    for (const log of sortedLogs) {
      const failed =
        log.training === "FAIL" ||
        log.deepWorkMinutes < 100 ||
        log.waterLiters < 3 ||
        log.creatine === "MISSED" ||
        log.screenTime > 2.5 ||
        log.noFapStatus === "SLIP" ||
        log.sleepHours < 7.5;

      if (failed) {
        consecutive++;
      } else {
        break;
      }
    }

    return consecutive;
  };

  const getNoFapStreak = () => {
    let streak = 0;
    const sortedLogs = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    for (const log of sortedLogs) {
      if (log.noFapStatus === "CLEAN") {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  if (!started) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full border border-zinc-700 p-8">
          <h1 className="text-2xl font-bold mb-2">AGENTIC CLI</h1>
          <h2 className="text-lg mb-6 text-zinc-400">LIFE OPERATING SYSTEM - 30 DAYS</h2>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block mb-2 text-sm">Sleep time (e.g., 23:00):</label>
              <input
                type="text"
                value={sleepTime}
                onChange={(e) => setSleepTime(e.target.value)}
                className="w-full bg-black border border-zinc-700 p-2"
                placeholder="23:00"
              />
            </div>

            <div>
              <label className="block mb-2 text-sm">Training type:</label>
              <input
                type="text"
                value={trainingType}
                onChange={(e) => setTrainingType(e.target.value)}
                className="w-full bg-black border border-zinc-700 p-2"
                placeholder="Gym / Running / Calisthenics"
              />
            </div>
          </div>

          <button
            onClick={startProtocol}
            className="w-full bg-white text-black py-3 font-bold hover:bg-zinc-300"
          >
            START DAY 1
          </button>
        </div>
      </div>
    );
  }

  const consecutiveFails = getConsecutiveFailures();

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        <div className="border border-zinc-700 mb-4 p-4">
          <h1 className="text-xl font-bold">AGENTIC CLI - DAY {currentDay}/30</h1>
          <p className="text-sm text-zinc-400">Sleep: {config?.sleepTime} | Training: {config?.trainingType}</p>

          {consecutiveFails >= 1 && (
            <div className="mt-2 p-2 bg-red-900 border border-red-700">
              <p className="text-sm font-bold">⚠️ WARNING: {consecutiveFails} consecutive failed day(s)</p>
              {consecutiveFails >= 2 && <p className="text-xs">PENALTY: No entertainment next day</p>}
              {consecutiveFails >= 3 && <p className="text-xs">SYSTEM AUDIT REQUIRED</p>}
            </div>
          )}
        </div>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveView("dashboard")}
            className={`px-4 py-2 border ${activeView === "dashboard" ? "bg-white text-black" : "border-zinc-700"}`}
          >
            DASHBOARD
          </button>
          <button
            onClick={() => setActiveView("log")}
            className={`px-4 py-2 border ${activeView === "log" ? "bg-white text-black" : "border-zinc-700"}`}
          >
            LOG TODAY
          </button>
          <button
            onClick={() => setActiveView("report")}
            className={`px-4 py-2 border ${activeView === "report" ? "bg-white text-black" : "border-zinc-700"}`}
          >
            WEEKLY REPORT
          </button>
        </div>

        {activeView === "dashboard" && (
          <div className="border border-zinc-700 p-4">
            <h2 className="text-lg font-bold mb-4">DAILY NON-NEGOTIABLES</h2>

            <div className="space-y-4">
              <div className="border border-zinc-700 p-3">
                <h3 className="font-bold mb-1">1. TRAINING</h3>
                <p className="text-sm text-zinc-400">45 min minimum, 4-5x/week | Low motivation: 20 min mandatory</p>
              </div>

              <div className="border border-zinc-700 p-3">
                <h3 className="font-bold mb-1">2. DEEP WORK</h3>
                <p className="text-sm text-zinc-400">2 blocks × 50 min | Phone outside room | Focus break = restart block</p>
              </div>

              <div className="border border-zinc-700 p-3">
                <h3 className="font-bold mb-1">3. WATER</h3>
                <p className="text-sm text-zinc-400">3 liters per day | Track: 1L / 2L / 3L</p>
              </div>

              <div className="border border-zinc-700 p-3">
                <h3 className="font-bold mb-1">4. CREATINE</h3>
                <p className="text-sm text-zinc-400">5g daily | Fixed time | Even on rest days</p>
              </div>

              <div className="border border-zinc-700 p-3">
                <h3 className="font-bold mb-1">5. SCREEN TIME</h3>
                <p className="text-sm text-zinc-400">Max 2.5h | Warning at 2h | Work usage excluded</p>
              </div>

              <div className="border border-zinc-700 p-3">
                <h3 className="font-bold mb-1">6. NO FAP</h3>
                <p className="text-sm text-zinc-400">Full abstinence | Urge → workout/cold shower/20 pushups</p>
                <p className="text-xs text-zinc-500 mt-1">Current streak: {getNoFapStreak()} days</p>
              </div>

              <div className="border border-zinc-700 p-3">
                <h3 className="font-bold mb-1">7. SLEEP</h3>
                <p className="text-sm text-zinc-400">7.5h minimum | Fixed window</p>
              </div>
            </div>

            <div className="mt-6 p-3 border border-zinc-700 bg-zinc-900">
              <p className="text-sm font-bold">Compliance: {calculateCompliance()}%</p>
              <p className="text-xs text-zinc-400 mt-1">Logs submitted: {logs.length}/30</p>
            </div>
          </div>
        )}

        {activeView === "log" && (
          <div className="border border-zinc-700 p-4">
            <h2 className="text-lg font-bold mb-4">LOG DAY {currentDay}</h2>

            <div className="space-y-4">
              <div>
                <label className="block mb-2 text-sm font-bold">Training:</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLogForm({ ...logForm, training: "DONE" })}
                    className={`px-4 py-2 border ${logForm.training === "DONE" ? "bg-green-700" : "border-zinc-700"}`}
                  >
                    DONE
                  </button>
                  <button
                    onClick={() => setLogForm({ ...logForm, training: "FAIL" })}
                    className={`px-4 py-2 border ${logForm.training === "FAIL" ? "bg-red-700" : "border-zinc-700"}`}
                  >
                    FAIL
                  </button>
                </div>
                {logForm.training === "DONE" && (
                  <input
                    type="number"
                    value={logForm.trainingMinutes}
                    onChange={(e) => setLogForm({ ...logForm, trainingMinutes: parseInt(e.target.value) || 0 })}
                    className="mt-2 w-full bg-black border border-zinc-700 p-2"
                    placeholder="Minutes trained"
                  />
                )}
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold">Deep Work (minutes):</label>
                <input
                  type="number"
                  value={logForm.deepWorkMinutes}
                  onChange={(e) => setLogForm({ ...logForm, deepWorkMinutes: parseInt(e.target.value) || 0 })}
                  className="w-full bg-black border border-zinc-700 p-2"
                  placeholder="100"
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold">Water (liters):</label>
                <input
                  type="number"
                  step="0.1"
                  value={logForm.waterLiters}
                  onChange={(e) => setLogForm({ ...logForm, waterLiters: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-black border border-zinc-700 p-2"
                  placeholder="3.0"
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold">Creatine:</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLogForm({ ...logForm, creatine: "TAKEN" })}
                    className={`px-4 py-2 border ${logForm.creatine === "TAKEN" ? "bg-green-700" : "border-zinc-700"}`}
                  >
                    TAKEN
                  </button>
                  <button
                    onClick={() => setLogForm({ ...logForm, creatine: "MISSED" })}
                    className={`px-4 py-2 border ${logForm.creatine === "MISSED" ? "bg-red-700" : "border-zinc-700"}`}
                  >
                    MISSED
                  </button>
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold">Screen Time (hours):</label>
                <input
                  type="number"
                  step="0.1"
                  value={logForm.screenTime}
                  onChange={(e) => setLogForm({ ...logForm, screenTime: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-black border border-zinc-700 p-2"
                  placeholder="2.5"
                />
                {logForm.screenTime >= 2 && logForm.screenTime < 2.5 && (
                  <p className="text-xs text-yellow-500 mt-1">⚠️ Warning: approaching limit</p>
                )}
                {logForm.screenTime > 2.5 && (
                  <p className="text-xs text-red-500 mt-1">❌ Limit exceeded</p>
                )}
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold">No Fap:</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLogForm({ ...logForm, noFapStatus: "CLEAN" })}
                    className={`px-4 py-2 border ${logForm.noFapStatus === "CLEAN" ? "bg-green-700" : "border-zinc-700"}`}
                  >
                    CLEAN
                  </button>
                  <button
                    onClick={() => setLogForm({ ...logForm, noFapStatus: "SLIP" })}
                    className={`px-4 py-2 border ${logForm.noFapStatus === "SLIP" ? "bg-red-700" : "border-zinc-700"}`}
                  >
                    SLIP
                  </button>
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm font-bold">Sleep (hours):</label>
                <input
                  type="number"
                  step="0.1"
                  value={logForm.sleepHours}
                  onChange={(e) => setLogForm({ ...logForm, sleepHours: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-black border border-zinc-700 p-2"
                  placeholder="7.5"
                />
              </div>

              <button
                onClick={submitLog}
                className="w-full bg-white text-black py-3 font-bold hover:bg-zinc-300 mt-4"
              >
                SUBMIT LOG
              </button>
            </div>
          </div>
        )}

        {activeView === "report" && (
          <div className="border border-zinc-700 p-4">
            <h2 className="text-lg font-bold mb-4">WEEKLY REPORT</h2>

            <div className="space-y-4">
              <div className="border border-zinc-700 p-3">
                <p className="text-sm font-bold">Compliance: {calculateCompliance()}%</p>
              </div>

              <div className="border border-zinc-700 p-3">
                <p className="text-sm font-bold">Weakest Habit: {getWeakestHabit()}</p>
              </div>

              <div className="border border-zinc-700 p-3">
                <p className="text-sm font-bold">Strongest Habit: {getStrongestHabit()}</p>
              </div>

              <div className="border border-zinc-700 p-3 bg-red-900">
                <p className="text-sm font-bold">Brutal Truth:</p>
                <p className="text-xs mt-2">
                  {calculateCompliance() < 70
                    ? "You are failing. Your excuses mean nothing. Execute or quit."
                    : calculateCompliance() < 85
                    ? "Average is not acceptable. Stop settling for mediocrity."
                    : "Compliance is acceptable. Do not get comfortable. Maintain."}
                </p>
              </div>

              <div className="border border-zinc-700 p-3">
                <p className="text-sm font-bold">Correction for Next Week:</p>
                <p className="text-xs mt-2">
                  Fix {getWeakestHabit()}. No negotiation. Track every instance. No skips.
                </p>
              </div>

              <div className="mt-6">
                <h3 className="font-bold mb-2">All Logs:</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {logs.length === 0 ? (
                    <p className="text-sm text-zinc-500">No logs yet.</p>
                  ) : (
                    logs.map((log, i) => (
                      <div key={i} className="border border-zinc-700 p-2 text-xs">
                        <p className="font-bold">{log.date}</p>
                        <div className="grid grid-cols-2 gap-1 mt-1 text-zinc-400">
                          <p>Training: {log.training}</p>
                          <p>Deep Work: {log.deepWorkMinutes}m</p>
                          <p>Water: {log.waterLiters}L</p>
                          <p>Creatine: {log.creatine}</p>
                          <p>Screen: {log.screenTime}h</p>
                          <p>No Fap: {log.noFapStatus}</p>
                          <p>Sleep: {log.sleepHours}h</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
