import { useState, useEffect } from "react";

export default function SystemClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed bottom-14 right-4 bg-white shadow-lg px-4 py-2 rounded text-gray-700 text-sm font-semibold z-50 border border-gray-200">
      🕒 {time.toLocaleString()}
    </div>
  );
}
