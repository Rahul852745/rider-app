import { mapIcons } from './art';
import { C } from './theme';

const LIBRARY = 'https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl';
/** OpenFreeMap needs no key and has no request limit. The credit line on the map must stay. */
const STYLE = 'https://tiles.openfreemap.org/styles/bright';

const pin = (icon: string, color: string, size: number) =>
  `<div class="pin" style="background:${color};width:${size}px;height:${size}px"><svg viewBox="0 0 24 24" width="${size * 0.56}" height="${size * 0.56}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg></div>`;

/** The page inside the map view. It says "open" when it can take places, then "ready" or "failed". `show` takes the places. */
export const mapPage = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<link rel="stylesheet" href="${LIBRARY}.css" integrity="sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK" crossorigin="anonymous">
<style>html,body,#map{margin:0;height:100%;background:#E3ECE6}.pin{border-radius:50%;border:3px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,.3);transition:opacity .3s}.old .pin{opacity:.55}.maplibregl-ctrl-bottom-right{bottom:24px}</style></head>
<body><div id="map"></div>
<script>
var say = function (text) { if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(text); else parent.postMessage({ map: text }, '*'); };
var wanted, map, ready = false, marks = {}, riderAt, moving, touched = 0, firstFit = true;
function put(name, html, at) {
  if (!at) { if (marks[name]) { marks[name].remove(); delete marks[name]; } return; }
  if (!marks[name]) { var el = document.createElement('div'); el.innerHTML = html; marks[name] = new maplibregl.Marker({ element: el }).setLngLat([at.lng, at.lat]).addTo(map); }
  marks[name].setLngLat([at.lng, at.lat]);
}
function draw(from) {
  map.getSource('way').setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[from.lng, from.lat], [wanted.home.lng, wanted.home.lat]] } });
}
function box() {
  var area = new maplibregl.LngLatBounds();
  [wanted.home, wanted.rider || wanted.store].forEach(function (p) { area.extend([p.lng, p.lat]); });
  return area;
}
function fit() {
  map.fitBounds(box(), { padding: wanted.padding, maxZoom: 16, duration: firstFit ? 0 : 800 });
  firstFit = false;
}
function apply() {
  if (!map && window.maplibregl) begin();
  if (!ready) return;
  put('store', '${pin(mapIcons.bag, C.green, 34)}', wanted.store);
  put('home', '${pin(mapIcons.home, C.green, 34)}', wanted.home);
  var to = wanted.rider, from = riderAt;
  cancelAnimationFrame(moving);
  if (!to || !from) {
    var changed = firstFit || !!to !== !!from;
    riderAt = to;
    put('rider', '${pin(mapIcons.bike, C.orange, 40)}', to);
    draw(to || wanted.store);
    if (changed) fit();
  } else {
    var start = performance.now();
    var step = function (now) {
      var t = Math.min(1, (now - start) / 2500);
      riderAt = { lat: from.lat + (to.lat - from.lat) * t, lng: from.lng + (to.lng - from.lng) * t };
      put('rider', '', riderAt);
      draw(riderAt);
      if (t < 1) moving = requestAnimationFrame(step);
      // Follow the rider, but not while someone is looking around the map.
      else if (Date.now() - touched > 15000 && !map.getBounds().contains([to.lng, to.lat])) fit();
    };
    moving = requestAnimationFrame(step);
  }
  if (marks.rider) marks.rider.getElement().classList.toggle('old', !!wanted.old);
}
window.show = function (places) { wanted = places; apply(); };
window.addEventListener('message', function (e) { if (e.data && e.data.home) window.show(e.data); });
function begin() {
  try {
    // Street tiles are loaded by the page itself: in some browsers the map's worker cannot do it from inside a frame.
    maplibregl.addProtocol('page', function (request, stop) {
      return fetch(request.url.slice(7), { signal: stop.signal }).then(function (r) { if (!r.ok) throw new Error('Tile ' + r.status); return r.arrayBuffer(); }).then(function (data) { return { data: data }; });
    });
    // Opens right at the order. Starting with the whole country would load a megabyte nobody looks at.
    map = new maplibregl.Map({ container: 'map', style: '${STYLE}', transformRequest: function (url, type) { return { url: type === 'Tile' ? 'page://' + url : url }; }, bounds: box(), fitBoundsOptions: { padding: wanted.padding, maxZoom: 16 }, minZoom: 5, attributionControl: { compact: false }, dragRotate: false, pitchWithRotate: false });
    map.touchZoomRotate.disableRotation();
    map.on('error', function () { if (!ready) say('failed'); });
    map.on('movestart', function (e) { if (e.originalEvent) touched = Date.now(); });
    // The pins do not wait for the streets.
    map.on('style.load', function () {
      map.addSource('way', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'way', type: 'line', source: 'way', layout: { 'line-cap': 'round' }, paint: { 'line-color': '${C.orange}', 'line-width': 4, 'line-dasharray': [0.5, 2] } });
      ready = true;
      say('ready');
      apply();
    });
  } catch (e) { say('failed'); }
}
</script>
<script src="${LIBRARY}.js" integrity="sha384-5+cfbwT0iiub6VsQAdn6yz16nr6sDiQoHx6tm4O8OVYXHYOxcffFmCJBL0dgdvGp" crossorigin="anonymous" onload="say('open')" onerror="say('failed')"></script>
</body></html>`;
