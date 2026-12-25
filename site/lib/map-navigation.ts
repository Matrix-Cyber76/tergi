import cameraArea from "./geo/reporting-area.json";
import {geometryContains} from "./geo/country";

export const georgiaBounds: [[number, number], [number, number]] = [[39.9, 41], [46.8, 43.7]];
export const navigationBounds: [[number, number], [number, number]] = georgiaBounds;
export const overviewPadding = {top: 70, bottom: 65, left: 24, right: 24};
/** Padding belongs to the actual canvas, never the surrounding controls/card rail. */
export function mapPadding(width:number,height:number) {
  return width<=1000 ? {top:12,bottom:12,left:5,right:5}
    : {top:Math.min(48,height*.12),bottom:24,left:18,right:18};
}
/** Old portrait share links contain huge vertical margins. Reframe the country,
 * while preserving intentionally focused city/report views. */
export function isCountryOverview(box:number[]) {
  return box.length===4 && box.every(Number.isFinite) && box[0]<=40.02 && box[1]<=41.05 && box[2]>=46.7 && box[3]>=43.58;
}
export type MapPoint = {lng: number; lat: number};
export type CameraView = MapPoint & {zoom: number; privateView?: boolean};
const home: MapPoint = {lng: 43.35, lat: 42.35};
const rings = cameraArea.coordinates;
const longitudeScale = Math.cos(42.35 * Math.PI / 180);

export function pointInCameraArea(lat:number,lng:number) { return geometryContains(cameraArea,lat,lng); }
/** Camera focus stays on Georgia and its 12 NM waters; wider sea viewing was removed.
 * Every island/foreign-land hole participates in nearest-boundary clamping. */
export function constrainMapCenter(point: MapPoint): MapPoint {
  if (!Number.isFinite(point.lng) || !Number.isFinite(point.lat)) return {...home};
  if (pointInCameraArea(point.lat, point.lng)) return {...point};
  let best = home, distance = Infinity;
  for (const ring of rings) for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1], b = ring[i];
    const dx = (b[0] - a[0]) * longitudeScale, dy = b[1] - a[1];
    const length = dx * dx + dy * dy;
    const fraction = length ? Math.max(0, Math.min(1, ((point.lng - a[0]) * longitudeScale * dx + (point.lat - a[1]) * dy) / length)) : 0;
    const lng = a[0] + fraction * (b[0] - a[0]), lat = a[1] + fraction * dy;
    const candidateDistance = ((lng - point.lng) * longitudeScale) ** 2 + (lat - point.lat) ** 2;
    if (candidateDistance < distance) { distance = candidateDistance; best = {lng, lat}; }
  }
  return best;
}

export function sameMapView(a: CameraView, b: CameraView) {
  return Math.abs(a.lng - b.lng) < 0.00001 && Math.abs(a.lat - b.lat) < 0.00001 && Math.abs(a.zoom - b.zoom) < 0.01;
}

/** Bounded in-memory history; no GPS or camera history is persisted. */
export class MapViewHistory {
  private views: CameraView[] = [];
  private current: CameraView | null = null;
  get canGoBack() { return this.views.length > 0; }
  sync(view: CameraView) { this.current = {...view}; }
  visit(view: CameraView) {
    if (this.current && !sameMapView(this.current, view)) this.views = [...this.views.slice(-29), this.current];
    this.sync(view);
  }
  back() {
    const previous = this.views.pop();
    if (!previous) return null;
    this.sync(previous);
    return {...previous};
  }
}

/** At overview, lock the frame. Zooming in gradually permits movement within that frame. */
export function constrainOverviewCenter(point:MapPoint,zoom:number,minimumZoom:number,center:MapPoint):MapPoint{const fraction=1-Math.pow(2,-Math.max(0,zoom-minimumZoom));const halfWidth=(georgiaBounds[1][0]-georgiaBounds[0][0])/2*fraction,halfHeight=(georgiaBounds[1][1]-georgiaBounds[0][1])/2*fraction;return constrainMapCenter({lng:Math.max(center.lng-halfWidth,Math.min(center.lng+halfWidth,point.lng)),lat:Math.max(center.lat-halfHeight,Math.min(center.lat+halfHeight,point.lat))})}
