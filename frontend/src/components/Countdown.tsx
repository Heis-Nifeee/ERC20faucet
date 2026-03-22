import { useEffect, useState } from "react";

export default function Countdown({ targetTimeSec }: { targetTimeSec: number }) {
  const [timeLeft, setTimeLeft] = useState(Math.max(0, targetTimeSec * 1000 - Date.now()));

  useEffect(() => {
    // Initial check
    let remaining = Math.max(0, targetTimeSec * 1000 - Date.now());
    setTimeLeft(remaining);

    if (remaining <= 0) return;

    const interval = setInterval(() => {
      remaining = Math.max(0, targetTimeSec * 1000 - Date.now());
      setTimeLeft(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 1000);
    
    return () => clearInterval(interval);
  }, [targetTimeSec]);

  if (targetTimeSec === 0) return <span className="text-green-400 font-bold">Ready to claim!</span>;
  if (timeLeft <= 0) return <span className="text-green-400 font-bold">Ready to claim!</span>;

  const hours = Math.floor(timeLeft / (1000 * 60 * 60));
  const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

  return (
    <span className="font-mono text-orange-400">
      Retry in {hours}hours {minutes}mins {seconds}secs
    </span>
  );
}
