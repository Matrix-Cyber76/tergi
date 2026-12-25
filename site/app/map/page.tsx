import MapExplorer from '../MapExplorer';
import {env} from 'cloudflare:workers';
import {displayMapURL,mapStyleURL} from '../../lib/map-config';

export default function MapPage() {
  const styleURL=mapStyleURL(env.MAP_STYLE_PATH);
  return <>
    <link rel="preload" href="/maps/overview.svg" as="image"/>
    <link rel="preconnect" href="https://tiles.openfreemap.org" crossOrigin="anonymous"/>
    <link rel="preload" href="/vendor/maplibre-gl.js" as="script"/>
    <link rel="stylesheet" href="/vendor/maplibre-gl.css"/>
    <link rel="preload" href={styleURL} as="fetch" crossOrigin="anonymous"/>
    <link rel="preload" href="/map-assets/planet?v=20261125b" as="fetch" crossOrigin="anonymous"/>
    <link rel="preload" href={displayMapURL} as="fetch" crossOrigin="anonymous"/>
    <MapExplorer mapStyleURL={styleURL}/>
  </>;
}
