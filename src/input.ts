// Global normalized pointer (-1..1), updated regardless of which DOM layer
// is on top, so the 3D scene keeps reacting beneath the overlay.
export const pointer = { x: 0, y: 0 };

if (typeof window !== "undefined") {
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
  });
}
