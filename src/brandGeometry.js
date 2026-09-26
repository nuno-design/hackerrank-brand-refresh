// Source proportions: the green cursor block in the HackerRank SVG.
export const BRAND_BLOCK_WIDTH = 12.8617;
export const BRAND_BLOCK_HEIGHT = 20;
export const BRAND_BLOCK_RATIO = BRAND_BLOCK_WIDTH / BRAND_BLOCK_HEIGHT;
export const GLASS_PANE_WIDTH = 2.48;
export const GLASS_PANE_HEIGHT = (GLASS_PANE_WIDTH / BRAND_BLOCK_RATIO) * 1.25;
export const GLASS_CENTER_Y = GLASS_PANE_HEIGHT / 2 + .025;
export const CHAKRA_PANE_HEIGHT = 8;
export const CHAKRA_PANE_WIDTH = CHAKRA_PANE_HEIGHT * BRAND_BLOCK_RATIO;

// Slightly longer flat logo sheets, blending back to auth dimensions on lift.
export const CLOSING_PANE_LENGTH_SCALE = 1.15;
