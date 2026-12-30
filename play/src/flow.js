// Veldra — the flow field: a breadth-first distance from the town centre over
// the free cells, so an enemy can step downhill toward it without a path search
// of its own. Kept out of the simulation module because it is a pure read of
// the map: the blocked grid and the centre, nothing else.

// N is the grid side in cells. The field is N * N, one Int32 per cell: the
// number of steps to the centre, or -1 where the cell is blocked or walled off.
export function computeFlow(sim, N) {
  const flow = new Int32Array(N * N).fill(-1);
  const t = sim.townCentre;
  if (!t) return flow;
  const start = (t.cz + Math.floor(t.h / 2)) * N + (t.cx + Math.floor(t.w / 2));
  if (start < 0 || start >= flow.length) return flow;
  flow[start] = 0;

  // The centre's own cells are blocked, so a search that starts on one of them
  // cannot leave it. The ring around the footprint is where the field starts:
  // one step from the walls, and the centre cell itself stays at zero.
  const q = [];
  for (let x = t.cx - 1; x <= t.cx + t.w; x++) {
    for (let z = t.cz - 1; z <= t.cz + t.h; z++) {
      if (x >= t.cx && x < t.cx + t.w && z >= t.cz && z < t.cz + t.h) continue;
      if (x < 0 || z < 0 || x >= N || z >= N) continue;
      const i = z * N + x;
      if (sim.blocked[i] || flow[i] !== -1) continue;
      flow[i] = 1;
      q.push(i);
    }
  }
  let head = 0;
  while (head < q.length) {
    const cur = q[head++];
    const cx = cur % N, cz = (cur - cx) / N;
    const d = flow[cur];
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
      const ni = nz * N + nx;
      if (flow[ni] !== -1) continue;
      if (sim.blocked[ni]) continue;
      flow[ni] = d + 1;
      q.push(ni);
    }
  }
  return flow;
}
