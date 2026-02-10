import React, { useEffect, useRef } from 'react';

interface AdsterraAdProps {
  scriptCode: string;
  height?: number | string;
  width?: number | string;
  className?: string;
}

const AdsterraAd: React.FC<AdsterraAdProps> = ({ scriptCode, height = '100%', width = '100%', className }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (iframe && scriptCode) {
      // Check if the code is just a URL (e.g. Direct Link) and not an HTML tag
      // This is a heuristic: starts with http/https and doesn't contain <script or <div
      const trimmed = scriptCode.trim();
      const isUrl = (trimmed.startsWith('http://') || trimmed.startsWith('https://')) && !trimmed.includes('<');

      if (isUrl) {
        // Try to load direct URL in iframe (Note: Many ad networks block this via X-Frame-Options)
        iframe.src = trimmed;
      } else {
        // It is a script or HTML code
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (doc) {
          doc.open();
          doc.write(`
            <!DOCTYPE html>
            <html lang="en">
              <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <meta name="referrer" content="no-referrer">
                <base target="_blank">
                <style>
                  body { 
                    margin: 0; 
                    padding: 0; 
                    display: flex; 
                    justify-content: center; 
                    align-items: center; 
                    min-height: 100vh; 
                    background: #000; 
                    color: white; 
                    overflow: hidden; 
                    font-family: system-ui, sans-serif;
                  }
                  /* Ensure ad containers take full space */
                  div[id^="ad"], div[class*="ad"] { width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; }
                  img, video, iframe { max-width: 100%; max-height: 100%; object-fit: contain; }
                </style>
              </head>
              <body>
                ${scriptCode}
              </body>
            </html>
          `);
          doc.close();
        }
      }
    }
  }, [scriptCode]);

  if (!scriptCode) return null;

  return (
    <div className={className} style={{ height: typeof height === 'number' ? `${height}px` : height, width: typeof width === 'number' ? `${width}px` : width }}>
      <iframe
        ref={iframeRef}
        title="ad-frame"
        width="100%"
        height="100%"
        style={{ border: 'none' }}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write"
        sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
      />
    </div>
  );
};

export default AdsterraAd;