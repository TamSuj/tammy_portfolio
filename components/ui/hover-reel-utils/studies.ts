// Deterministic placeholder images for HoverReel rows with no `image` supplied.
// Not exercised by the portfolio (every real project supplies an image), but
// the component imports it unconditionally so it must exist and compile.

function hashColor(seed: number): string {
  const h = Math.abs(Math.sin(seed * 999.17)) * 360;
  return `hsl(${h.toFixed(0)}, 55%, 42%)`;
}

export function studyURL(seed: number, w: number, h: number): string {
  if (typeof document === "undefined") return "";

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.fillStyle = hashColor(seed);
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  const step = Math.max(24, w / 10);
  for (let x = -h; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x + h, 0);
    ctx.stroke();
  }

  return canvas.toDataURL("image/png");
}
