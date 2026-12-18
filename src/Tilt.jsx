import { createElement, useRef } from "react";

export default function Tilt({
  tag = "div",
  className = "",
  max = 10,
  children,
  ...rest
}) {
  const ref = useRef(null);

  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const move = (e) => {
    if (reduce || !ref.current) return;
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", `${(x - 0.5) * 2 * max}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 2 * max}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };

  const leave = () => {
    if (!ref.current) return;
    const el = ref.current;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return createElement(
    tag,
    {
      ...rest,
      ref,
      className: `tilt ${className}`,
      onMouseMove: move,
      onMouseLeave: leave,
    },
    children
  );
}