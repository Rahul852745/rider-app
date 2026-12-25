import { useEffect, useRef } from 'react';
import { Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { mapPage } from './map-page';

export type FrameProps = { places: object; onState: (state: string) => void };

export function MapFrame({ places, onState }: FrameProps) {
  const view = useRef<WebView<object>>(null);
  const text = JSON.stringify(places);
  useEffect(() => { view.current?.injectJavaScript(`window.show && window.show(${text}); true;`); }, [text]);
  return (
    <WebView<object>
      ref={view} source={{ html: mapPage }} originWhitelist={['*']} style={{ flex: 1, backgroundColor: '#E3ECE6' }} overScrollMode="never" bounces={false} scrollEnabled={false}
      onMessage={(e) => { if (e.nativeEvent.data !== 'open') onState(e.nativeEvent.data); else view.current?.injectJavaScript(`window.show(${text}); true;`); }}
      onError={() => onState('failed')} onRenderProcessGone={() => onState('failed')} onContentProcessDidTerminate={() => onState('failed')}
      // Links in the credit line open in the browser, not in the map.
      setSupportMultipleWindows={false}
      onShouldStartLoadWithRequest={(r) => { if (!/^https?:/.test(r.url)) return true; Linking.openURL(r.url).catch(() => {}); return false; }}
    />
  );
}
