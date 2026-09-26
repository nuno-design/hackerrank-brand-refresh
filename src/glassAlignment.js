import { GLASS_PANE_WIDTH } from './brandGeometry';
// Project the eight rounded panes onto the camera's horizontal axis.
// Moving the camera by the remaining space anchors the rotating silhouette
// to the grid edge without enlarging or cropping the glass.
export function glassRightOffset(yaw, rotation, halfWidth) {
  const halfWidthPane = GLASS_PANE_WIDTH / 2;
  const widthScale = GLASS_PANE_WIDTH / 1.6;
  let edge = -Infinity;
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4 + rotation - yaw;
    const x = Math.abs(Math.cos(angle));
    const z = Math.abs(Math.sin(angle));
    const bevel = .025 * Math.hypot(widthScale * x, z);
    const extent = (halfWidthPane - .025 * widthScale) * x + (.075 - .025) * z + bevel;
    edge = Math.max(edge, 3.2 * Math.sin(angle) + extent);
  }
  return halfWidth - edge - .008;
}
