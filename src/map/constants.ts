/** Camera and interaction constants matching demo.html */

export const HOME: [number, number, number, number] = [-280, -220, 2960, 1875]

export const STOP: [number, number][] = [
  [91.9, 266.2],
  [153.1, 427.9],
  [319.9, 556.0],
  [227.6, 697.3],
  [119.9, 726.0],
  [119.3, 842.0],
  [162.0, 884.3],
  [91.7, 961.9],
  [176.4, 1060.3],
  [270.8, 1095.3],
  [329.4, 1233.3],
  [292.0, 1410.1],
  [354.9, 1420.2],
  [417.5, 1381.7],
  [687.1, 1358.4],
  [697.8, 1316.6],
  [762.9, 1301.8],
  [778.2, 1331.0],
  [856.0, 1304.1],
  [886.6, 1370.4],
  [954.5, 1406.6],
  [994.2, 1378.2],
  [1123.5, 1457.6],
  [1341.7, 1425.0],
  [1447.5, 1364.1],
  [1401.4, 1239.2],
  [1502.8, 1238.5],
  [1506.7, 1188.0],
  [1566.5, 1186.8],
  [1596.6, 1114.8],
  [1811.7, 1054.8],
  [1927.1, 1149.2],
  [2094.3, 1113.5],
  [1995.2, 990.6],
  [1986.8, 916.5],
  [1909.7, 908.0],
  [1885.8, 893.1],
  [1887.6, 884.6],
  [1959.2, 850.0],
  [1987.4, 778.9],
  [2047.3, 782.4],
  [2054.6, 554.5],
  [2114.7, 471.9],
  [2246.6, 479.0],
  [2297.4, 395.3],
  [2286.6, 304.6],
  [2080.4, 256.6],
  [2053.0, 180.4],
  [1987.9, 205.5],
  [1956.9, 162.4],
  [1870.3, 178.6],
  [1824.7, 125.6],
  [1752.8, 115.6],
  [1425.6, 191.8],
  [1297.2, 319.0],
  [1163.4, 359.7],
  [1018.5, 309.0],
  [932.1, 329.7],
  [847.4, 293.6],
  [732.2, 330.8],
  [469.5, 253.4],
  [283.1, 263.8],
  [275.1, 192.9],
  [334.3, 151.7],
  [203.0, 84.7],
  [183.9, 155.1],
  [109.2, 182.3],
]

export const ZOOM_MIN = 0.65
export const ZOOM_MAX = 16
export const HOVER_DELAY = 500
export const SEARCH_DELAY = 1300
export const SEARCH_MIN = 3
export const SEARCH_ZOOM = 2.7
export const FLIGHT_DURATION_MS = 1100
/** Horizontal placement of the focused region in the view (0 = left edge, 0.5 = center). */
export const FOCUS_VIEW_X = 0.28
/** Keep in sync with the `max-width: 720px` panel/search media queries in map.css. */
export const MOBILE_QUERY = '(max-width: 720px)'
/**
 * Mobile bottom sheet: the region is centred in the strip of map between the search bar
 * and the sheet. Vertical centre / height of that strip as a fraction of the viewport.
 */
export const FOCUS_VIEW_Y_MOBILE = 0.3
export const FOCUS_VIEW_H_MOBILE = 0.36
export const ALLOW = 0.1
