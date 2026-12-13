import { useSyncExternalStore } from "react";
import { Heart } from "lucide-react";

const key = "shriva.saved";
function read() {
  try {
    const ids = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(ids)) return ids;
  } catch { /* Private browsing */ }
  return [];
}

let saved = read();
const listeners = new Set();
function notify() { listeners.forEach(fn => fn()); }
window.addEventListener("storage", event => {
  if (event.key === key || !event.key) {
    saved = read();
    notify();
  }
});
function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function useSaved() {
  return useSyncExternalStore(subscribe, () => saved);
}

export function SaveButton({ product }) {
  const ids = useSaved();
  const active = ids.includes(product.id);
  function toggle() {
    saved = active ? ids.filter(id => id !== product.id) : [...ids, product.id];
    try { localStorage.setItem(key, JSON.stringify(saved)); } catch { /* Keep in memory */ }
    notify();
  }
  return (
    <button type="button" onClick={toggle} aria-pressed={active} aria-label={"Save " + product.name}
      className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-maroon shadow-sm transition hover:scale-105 active:scale-90">
      <Heart size={21} fill={active ? "#DD9E51" : "none"} />
    </button>
  );
}
