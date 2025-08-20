import React, { useCallback, useEffect, useState } from "react";
import "./App.css";
import Button from "./Button";
import MatchMe from "./MatchMe";
import RandColor from "./ColorRandomizer";
import { useCountdown } from "./Timer";

function App() {
  // ---- player & scoring ----
  const [name, setName] = useState("");
  const [inGame, setInGame] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0); // highest consecutive wins for current player

  // ---- game colors ----
  const [targetColor, setTargetColor] = useState(() => RandColor());
  const [btnColors, setBtnColors] = useState(["", "", ""]);

  // ---- countdown: 45s per round, tick every 250ms, autostart=false (we start after name) ----
  const countdown = useCountdown(45000, 250, false);

  // Start a fresh round (new target, clear buttons, reset+start timer)
  const startRound = useCallback(() => {
    setBtnColors(["", "", ""]);
    setTargetColor(RandColor());
    countdown.reset();
    countdown.start();
  }, [countdown]);

  // Start a brand new player session (clear everything)
  const startNewPlayer = useCallback(() => {
    setInGame(false);
    setName("");
    setStreak(0);
    setBestStreak(0); // reset best for a brand new player
    setBtnColors(["", "", ""]);
    setTargetColor(RandColor());
    countdown.stop();
  }, [countdown]);

  // Begin game after entering a valid name
  const beginGame = useCallback(
    (e) => {
      e?.preventDefault?.();
      if (!name.trim()) return;
      setInGame(true);
      setStreak(0);
      startRound();
    },
    [name, startRound]
  );

  // When the timer hits zero, it's a loss: reset current streak and begin a new round
  useEffect(() => {
    if (!inGame) return;
    if (countdown.seconds <= 0) {
      setStreak(0);
      startRound();
    }
  }, [countdown.seconds, inGame, startRound]);

  // Check if all 3 button colors match the target (and are non-empty)
  const allMatch = useCallback(
    (colors, target) => colors.every((c) => c && c === target),
    []
  );

  // Handle a button press: recolor that button, check win, update streak/best, start next round if won
  const handleButtonClick = useCallback(
    (i) => {
      if (!inGame) return;
      setBtnColors((prev) => {
        const next = [...prev];
        next[i] = RandColor();

        if (allMatch(next, targetColor)) {
          // compute next streak, then update best to the max
          setStreak((s) => {
            const nextStreak = s + 1;
            setBestStreak((b) => Math.max(b, nextStreak));
            return nextStreak;
          });
          startRound();
        }
        return next;
      });
    },
    [inGame, allMatch, targetColor, startRound]
  );

  // ---- optional: persist best streak per player in localStorage ----
  // Load best streak when player name changes
  useEffect(() => {
    if (!name.trim()) {
      setBestStreak(0);
      return;
    }
    const saved = localStorage.getItem(`bestStreak:${name}`);
    setBestStreak(saved ? Number(saved) : 0);
  }, [name]);

  // Save best streak whenever it changes (for the current player)
  useEffect(() => {
    if (!name.trim()) return;
    localStorage.setItem(`bestStreak:${name}`, String(bestStreak));
  }, [name, bestStreak]);

  return (
    <div className="app">
      {/* Header sits over the STAGE column (not the whole grid) */}
      <header className="topbar">
        <h1 className="title">ColoRoulette</h1>
        <div className="timer">
          Time remaining: {inGame ? countdown.seconds : "—"}
        </div>
      </header>

      {/* Center stage */}
      <section className="stage">
        <MatchMe color={targetColor} />
        <div className="button-row">
          <Button
            label="Color me"
            color={btnColors[0]}
            onClick={() => handleButtonClick(0)}
          />
          <Button
            label="Color me"
            color={btnColors[1]}
            onClick={() => handleButtonClick(1)}
          />
            <Button
            label="Color me"
            color={btnColors[2]}
            onClick={() => handleButtonClick(2)}
          />
        </div>
      </section>

      {/* Right sidebar */}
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
            <button className="panel-btn" type="submit">
              Start game
            </button>
          </form>
        ) : (
          <>
            <div className="panel">
              <div className="panel-label">Player</div>
              <div className="panel-value">{name}</div>
            </div>
            <div className="panel">
              <div className="panel-label">Wins (streak)</div>
              <div className="panel-value">{streak}</div>
            </div>
            <div className="panel">
              <div className="panel-label">Best streak</div>
              <div className="panel-value">{bestStreak}</div>
            </div>
            <button className="panel-btn" onClick={startNewPlayer}>
              New player
            </button>
          </>
        )}
      </aside>
    </div>
  );
}

export default App;
