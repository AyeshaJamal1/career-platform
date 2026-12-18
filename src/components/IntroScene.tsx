"use client";
import { useEffect, useState } from "react";

interface Digit { d: string; speed: string; delay: string }

function makeRows(): Digit[][] {
  return Array.from({ length: 18 }, () =>
    Array.from({ length: 24 }, () => ({
      d: Math.random() > 0.5 ? "1" : "0",
      speed: `${(0.5 + Math.random() * 2).toFixed(2)}s`,
      delay: `${(-Math.random() * 3).toFixed(2)}s`,
    })),
  );
}

/** The hacker illustration with a live, flickering binary stream on its laptop screen. */
export default function IntroScene() {
  const [rows, setRows] = useState<Digit[][]>([]);
  useEffect(() => setRows(makeRows()), []); // random digits are created in the browser only
  const all = [...rows, ...rows]; // duplicated for a seamless loop
  return (
    <div className="intro-scene" role="img" aria-label="A person in a hoodie coding at a laptop full of glowing purple binary">
      <div className="intro-screen" aria-hidden="true">
        <div className="binary-stream">
          {all.map((row, i) => (
            <div key={i} className="binary-row">
              {row.map((c, j) => (
                <span key={j} style={{ ["--speed" as string]: c.speed, ["--delay" as string]: c.delay }}>{c.d}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
