import { useEffect, useRef } from 'react';
import type { FrameProps } from './map-frame';
import { mapPage } from './map-page';

export function MapFrame({ places, onState }: FrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(places);
  const text = JSON.stringify(places);
  useEffect(() => { latest.current = JSON.parse(text); frame.current?.contentWindow?.postMessage(latest.current, '*'); }, [text]);
  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || !e.data?.map) return;
      if (e.data.map !== 'open') onState(e.data.map);
      else frame.current?.contentWindow?.postMessage(latest.current, '*');
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, [onState]);
  return <iframe ref={frame} title="Map" srcDoc={mapPage} sandbox="allow-scripts allow-popups" style={{ border: 0, width: '100%', height: '100%' }} />;
}
