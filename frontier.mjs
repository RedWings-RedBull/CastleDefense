// Distances from the town centre, in metres. The lip of the hollow is
// inside the forest. Soldiers cross it well before reaching open ground.
export const treeLine = (radius) => radius + 36;
export const forestDepth = 18;
export const crest = (radius) => treeLine(radius) + forestDepth;
export const hollow = 24;
export const marchStart = (radius) => crest(radius) + hollow;

// A long, gentle slope keeps feet and the terrain mesh together. The
// bottom is low enough to hide even the tallest unit from a watchtower.
export function groundHeight(x, z, ridge) {
  const depth = Math.max(Math.abs(x), Math.abs(z)) - ridge;
  if (depth <= 0 || depth >= hollow * 2) return 0;
  const t = 1 - Math.abs(depth / hollow - 1);
  return -10 * t * t * (3 - 2 * t);
}

// Lane coordinates increase along world X on the north and south fronts,
// and world Z on the other two. Both the march and the trees use this bend.
export const spacing = 9;
export function trailCenter(lane, depth) {
  const t = Math.min(1, Math.max(0, depth / (2 * forestDepth)));
  const bend = 4.7 + 1.05 * Math.sin(lane * 1.73 + 0.4);
  return lane * spacing + bend * Math.sin(Math.PI * t) ** 2;
}

export function trailPoint(side, across, distance) {
  switch (side) {
    case "north": return { x: across, z: -distance };
    case "south": return { x: across, z: distance };
    case "east": return { x: distance, z: across };
    case "west": return { x: -distance, z: across };
  }
}
