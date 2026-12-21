import { Check, Circle } from "lucide-react";

export const tasks = ["Review the brief", "Sketch the flow", "Share a draft"];
export function Task({ index, active }: { index: number; active: boolean }) {
  const Icon = active ? Check : Circle;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 32,
        padding: "0 48px",
        height: 148,
        color: active ? "#ffcc67" : "#f0f3ff",
      }}
    >
      <Icon size={40} strokeWidth={2} />
      <span style={{ fontWeight: 550, fontSize: 42, letterSpacing: -1.6 }}>{tasks[index]}</span>
      <span style={{ marginLeft: "auto", fontSize: 28, opacity: 0.6 }}>0{index + 1}</span>
    </div>
  );
}
