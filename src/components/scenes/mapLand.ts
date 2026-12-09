// Written by map_paint.cjs in the mockups folder, with public/maps/paint-*.svg. Don't edit by hand.

type Point = readonly [x: number, y: number];

export interface LandShape {
  /** The drawing's width and height, and the land's picture, which runs on past its edges. */
  view: Point;
  box: readonly [x: number, y: number, width: number, height: number];
  /** How big things are drawn, against the wide drawing. */
  k: number;
  /** Pixels per km, by the scale bar. */
  km: number;
  home: Point;
  spot: Point;
  peak: Point;
  you: Point;
  /** The distance measured at step 2, from the church to the hamlet. */
  measure: readonly [Point, Point];
  church: Point;
}

export const LANDS: { wide: LandShape; tall: LandShape } = {"wide":{"view":[1192,772],"box":[-260,-500,1760,1520],"k":1,"km":46,"home":[285,452],"spot":[960,408],"peak":[725,235],"you":[548,506],"measure":[[492,512],[814,522]],"church":[492,552]},"tall":{"view":[390,844],"box":[-400,-250,1190,1344],"k":0.6,"km":27.599999999999998,"home":[62,432],"spot":[338,397],"peak":[262,222],"you":[182,478],"measure":[[146,494],[284,498]],"church":[140,524]}};
