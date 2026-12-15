// Paste into the page (agent-browser eval "$(cat .claude/skills/dashkit/find-clipped-rings.js)") after a
// visual change: lists every element whose outside ring or shadow a clipping parent cuts, such as key
// caps losing their top and bottom edge. An empty list means nothing is cut on this screen.
(() => {
  const found = new Set();
  for (const element of document.querySelectorAll("body *")) {
    const style = getComputedStyle(element);
    const layers = style.boxShadow === "none" ? [] : style.boxShadow.split(/,(?![^(]*\))/);
    const hasOutsideRing = layers.some(
      (layer) => !layer.includes("inset") && !layer.includes("rgba(0, 0, 0, 0)"),
    );
    const box = element.getBoundingClientRect();
    if (!hasOutsideRing || box.width === 0 || box.height === 0) continue;
    for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      const parentStyle = getComputedStyle(parent);
      const clipsX = parentStyle.overflowX !== "visible" && parent.scrollWidth <= parent.clientWidth + 1;
      const clipsY = parentStyle.overflowY !== "visible" && parent.scrollHeight <= parent.clientHeight + 1;
      if (parentStyle.overflowX === "visible" && parentStyle.overflowY === "visible") continue;
      const edge = parent.getBoundingClientRect();
      const cutX = clipsX && (box.left - 1 < edge.left || box.right + 1 > edge.right);
      const cutY = clipsY && (box.top - 1 < edge.top || box.bottom + 1 > edge.bottom);
      if (cutX || cutY) {
        found.add(`${element.tagName.toLowerCase()}.${String(element.className).slice(0, 60)} cut by ${parent.tagName.toLowerCase()}.${String(parent.className).slice(0, 60)}`);
      }
      break;
    }
  }
  return JSON.stringify([...found], null, 2);
})();
