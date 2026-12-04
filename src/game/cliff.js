import { MAP } from "./mapTextures";
import { MAP_HEIGHT, MAP_WIDTH, TILE, TILE_SIZE } from "./spriteConstants";

const EXTRA_PIXELS_TO_EDGE = 12;
const WALKABLE_GRASS_WIDTH_WATER_EDGE = 12;
const SIDE_WALL_WIDTH = 4;
const SIDE_WALL_TOP = 6;

// Waterfalls and rivers continue the cliff body, so they count as cliff for shape.
const CLIFF_LIKE = new Set([TILE.CLIFF, TILE.WATERFALL, TILE.RIVER]);

const getTile = (x, y) =>
  x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT ? MAP[y][x] : undefined;

export function isCliffLike(x, y) {
  return CLIFF_LIKE.has(getTile(x, y));
}

// The brown face is the lowest cliff row.
export function isCliffFace(x, y) {
  return !isCliffLike(x, y + 1);
}

// The row directly above the face: grass on top, brown on the bottom half.
export function isCliffLip(x, y) {
  return isCliffLike(x, y + 1) && !isCliffLike(x, y + 2);
}

// A cliff top with no cliff beside it is drawn with a brown side wall.
function isOnSideWall(x, y, localX, localY) {
  // The hitbox reaches below the drawn feet, so start the wall lower.
  if (!isCliffLike(x, y - 1) && localY < SIDE_WALL_TOP) return false;
  if (!isCliffLike(x - 1, y) && localX < SIDE_WALL_WIDTH) return true;
  return !isCliffLike(x + 1, y) && localX >= TILE_SIZE - SIDE_WALL_WIDTH;
}

export function isCliffBlocked(x, y, localX, localY) {
  if (isCliffFace(x, y)) return true;
  if (isOnSideWall(x, y, localX, localY)) return true;
  return isCliffLip(x, y) && localY >= EXTRA_PIXELS_TO_EDGE;
}

// Mirrors drawWaterfall
function getGrassWaterSide(x, y) {
  const tile = getTile(x, y);
  if (tile !== TILE.RIVER && tile !== TILE.WATERFALL) return null;
  if (getTile(x - 1, y) !== tile) return "left";
  if (getTile(x + 1, y) !== tile) return "right";
  return null;
}

export function isGrassWaterSide(x, y, localX) {
  const side = getGrassWaterSide(x, y);
  if (side === "left") return localX < WALKABLE_GRASS_WIDTH_WATER_EDGE;
  if (side === "right")
    return localX >= TILE_SIZE - WALKABLE_GRASS_WIDTH_WATER_EDGE;
  return false;
}

// Waterfall tiles are drawn as one 3-row cliff: only the top row has grass.
export function isGrassWaterSideSolid(x, y, localY) {
  if (getTile(x, y) === TILE.RIVER) return false;
  const isTopWaterfallRow = getTile(x, y - 1) !== TILE.WATERFALL;
  return !isTopWaterfallRow || localY >= EXTRA_PIXELS_TO_EDGE;
}
