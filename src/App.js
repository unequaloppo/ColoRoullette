import React, { useCallback, useEffect, useMemo, useState, useRef } from "react";
import "./App.css";
import Button from "./Button";
import MatchMe from "./MatchMe";
import RandColor from "./ColorRandomizer";
import { useCountdown } from "./Timer";
import { ResponsiveContainer,BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid} from "recharts";

// inside App()


function TimerRing({ size = 560, stroke = 10, progress = 1, track = "#2a2a2a", fg = "#f4c430" }) {

  const r = (size - stroke) / 2; //lots of circle math
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(1, progress)));
  return (
    <svg className="timer-ring" width={size} height={size} pointerEvents="none">

      <circle cx={size/2} cy={size/2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
      <circle cx={size/2} cy={size/2} r={r} stroke={fg} strokeWidth={stroke} fill="none"
              strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"   //style up the circle
              transform={`rotate(-90 ${size/2} ${size/2})`} />
    </svg>
  );
}

function App() {
 //scoring galoring
  const [name, setName] = useState("");
  const [inGame, setInGame] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0); // highest consecutive wins (per player this session)
  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);

  const [round, setRound] = useState(1);
  const [streakHistory, setStreakHistory] = useState([]); 
  const wrapRef = useRef(null);
  const [ringSize, setRingSize] = useState(560);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      // keep it sane
      setRingSize(Math.max(140, Math.min(width, height)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [top10, setTop10] = useState(() => {
    try {
      const raw = localStorage.getItem("highscores");
      return raw ? JSON.parse(raw) : []; //new or empty
    } catch { return []; }
  });

  // set a random color
  const [targetColor, setTargetColor] = useState(() => RandColor());
  const [btnColors, setBtnColors] = useState(["", "", ""]);


  const totalMs = 45000;
  const countdown = useCountdown(totalMs, 250, false);


  const upsertHighscore = useCallback((player, best) => {
    if (!player.trim()) return;
    setTop10(prev => {
      const map = new Map(prev.map(r => [r.name, r.best]));
      const prevBest = map.get(player) ?? 0;  
      if (best > prevBest) map.set(player, best);
      const merged = Array.from(map, ([name, best]) => ({ name, best }));
      merged.sort((a, b) => b.best - a.best);
      const sliced = merged.slice(0, 10);
      try { localStorage.setItem("highscores", JSON.stringify(sliced)); } catch {}   //store a score local
      return sliced;
    });
  }, []);

  const startRound = useCallback(() => {
    setBtnColors(["", "", ""]);
    setTargetColor(RandColor());
    countdown.reset();
    countdown.start();
  }, [countdown]);

  const startNewPlayer = useCallback(() => {
    upsertHighscore(name, bestStreak);
    setInGame(false);
    setName("");
    setStreak(0);
    setBestStreak(0);
    setWins(0);
    setLosses(0);
    setRound(1);
    setStreakHistory([]);
    setBtnColors(["", "", ""]);
    setTargetColor(RandColor());
    countdown.stop();
  }, [countdown, upsertHighscore, name, bestStreak]);

  const beginGame = useCallback((e) => {
    e?.preventDefault?.();
    if (!name.trim()) return;
    setInGame(true);
    setStreak(0);
    setWins(0);
    setLosses(0);
    setRound(1);
    setStreakHistory([]);
    startRound();
  }, [name, startRound]);

  
  useEffect(() => {
    if (!inGame) return;
    if (countdown.seconds <= 0) {    // time out = loss
      setLosses(l => l + 1);
      setStreak(0);
      setStreakHistory(h => [...h, { round: round + 1, streak: 0 }]);
      setRound(r => r + 1);
      upsertHighscore(name, bestStreak);    // update leaderboard in case bestStreak changed earlier
      startRound();
    }
  }, [countdown.seconds, inGame, round, name, bestStreak, upsertHighscore, startRound]);

  const allMatch = useCallback(
    (colors, target) => colors.every((c) => c && c === target),
    []
  );

  const handleButtonClick = useCallback((i) => {
    if (!inGame) return;
    setBtnColors((prev) => {
      const next = [...prev];
      next[i] = RandColor();

      if (allMatch(next, targetColor)) {
        setStreak((s) => {
          const nextStreak = s + 1;
          setBestStreak((b) => {
            const candidate = Math.max(b, nextStreak);
            if (candidate > b) upsertHighscore(name, candidate);
            return candidate;
          });
          setWins(w => w + 1);
          setStreakHistory(h => [...h, { round: round + 1, streak: nextStreak }]);
          setRound(r => r + 1);
          return nextStreak;
        });
        startRound();
      }
      return next;
    });
  }, [inGame, allMatch, targetColor, round, startRound, upsertHighscore, name]);

  
  useEffect(() => {
    if (!name.trim()) return;
    try {
      const saved = localStorage.getItem(`bestStreak:${name}`);
      setBestStreak(saved ? Number(saved) : 0);
    } catch {  }
  }, [name]);
  useEffect(() => {
    if (!name.trim()) return;
    try { localStorage.setItem(`bestStreak:${name}`, String(bestStreak)); } catch {}
  }, [name, bestStreak]);

  const barData = useMemo(() => {
   
    return top10.map((r) => ({
      name: r.name.length > 8 ? r.name.slice(0, 8) + "…" : r.name,
      best: r.best
    }));
  }, [top10]);

  return (
    <div className="app">
      
      <header className="topbar">
        <h1 className="title">ColoRoulette</h1>
        <div className="timer">Time remaining: {inGame ? countdown.seconds : "—"}</div>
      </header>

      
      <section className="stage">
    <div className="circle-wrapper" ref={wrapRef}>
      <TimerRing
        size={ringSize}
        stroke={10}
        fg="#f4c430"
        track="#2a2a2a"
        progress={inGame ? countdown.remainingMs / totalMs : 1}
      />
      <MatchMe color={targetColor} />
    </div>

        <div className="button-row">
          <Button label="Color me" color={btnColors[0]} onClick={() => handleButtonClick(0)} />
          <Button label="Color me" color={btnColors[1]} onClick={() => handleButtonClick(1)} />
          <Button label="Color me" color={btnColors[2]} onClick={() => handleButtonClick(2)} />
        </div>
      </section>
              {/* NEW left side */}
        <div className="top10-left panel">
          <div className="panel-label">🏆Top 10 : Best Streaks🔥🔥</div>
          <div className="top10-chart"style={{ width: "100%", height: 160 }}>
            <ResponsiveContainer>
              <BarChart data={barData} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="best" fill="#7cc4a5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      {/* Sidebar: name, streaks, new player, charts, leaderboard */}
      <aside className="sidebar">
        {!inGame ? (
          <form className="panel" onSubmit={beginGame}>
            <label className="panel-label">Player name</label>
            <input
              className="name-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              autoFocus
            />
            <button className="panel-btn" type="submit">Start game</button>
          </form>
        ) : (
          <>
            <div className="panel">
              <div className="panel-label">Player</div>
              <div className="panel-value">{name || "—"}</div>
            </div>
            <div className="panel">
              <div className="panel-label">🏅Wins (streak)</div>
              <div className="panel-value">{streak}</div>
            </div>
            <div className="panel">
              <div className="panel-label">Best streak🔥</div>
              <div className="panel-value">{bestStreak}</div>
            </div>
            <div className="panel">
              <div className="panel-label">This session</div>
              <div className="panel-value">🏅{wins} wins / {losses} losses❌</div>
            </div>
            <button className="panel-btn" onClick={startNewPlayer}>New player</button>

            
           

            <div className="panel">
              <div className="panel-label">Leaderboard (Top 10)</div>
              {top10.length === 0 ? (
                <div className="panel-value">No scores yet.</div>
              ) : (
                <ol style={{ paddingLeft: "1.2rem", margin: 0 }}>
                  {top10.map((r, idx) => (
                    <li key={r.name + idx} style={{ marginBottom: "4px" }}>
                      <strong>{r.name}</strong>: {r.best}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </>
        )}
      </aside>
      <footer>Developed by Dallas Chroniger 2025</footer>
    </div>
    
  );
}

export default App;
