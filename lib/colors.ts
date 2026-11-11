// 책등·가게 그림 색: walnut, moss, oxblood, ochre, slate-moss (docs/DESIGN.md)
const SPINES = ["#5b3a24", "#2e5a43", "#6b2e2a", "#7d5e37", "#3e4a3a"];

export function spineColor(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SPINES[h % SPINES.length];
}
