/** The only thing the grand prix module may ask of the world around it. The city and the parks never import this module, and it never imports them. */
export interface TrackHit { s: number; o: number; ux: number; uz: number }            // distance round the lap, metres right (+) or left (-) of the middle, direction
export interface WorldContract {
  readonly lapLength: number;
  groundAt(x: number, z: number): number;                                             // road height, metres
  curvature(s: number): number;                                                       // 1/m
  halfWidth(s: number, side: 1 | -1): number;                                         // metres from the middle to the barrier
  nearest(x: number, z: number): TrackHit;
  point(s: number, o: number): [number, number, number, number];                      // x, z, direction x, direction z
}
