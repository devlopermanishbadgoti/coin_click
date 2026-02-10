import React from 'react';

interface OnClickAAdProps {
  scriptCode: string;
  height?: number | string;
  width?: number | string;
  className?: string;
}

const OnClickAAd: React.FC<OnClickAAdProps> = ({ scriptCode, height = '100%', width = '100%', className }) => {
  if (!scriptCode) return null;

  const trimmedCode = scriptCode.trim();
  // Simple detection: if it starts with http/https and doesn't look like an HTML tag
  const isUrl = (trimmedCode.startsWith('http://') || trimmedCode.startsWith('https://')) && !trimmedCode.includes('<');

  return (
    <div className={`relative ${className || ''}`} style={{ height: typeof height === 'number' ? `${height}px` : height, width: typeof width === 'number' ? `${width}px` : width, overflow: 'hidden' }}>
      {isUrl ? (
        <>
          {/* Overlay link to ensure click opens in browser for URL types (e.g. URL shorteners) */}
          <a
            href={trimmedCode}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute inset-0 z-20 w-full h-full cursor-pointer"
            aria-label="Open Ad"
          />
          <iframe
            src={trimmedCode}
            title="ad-frame-url"
            className="w-full h-full border-none bg-black"
            sandbox="allow-forms allow-scripts allow-same-origin allow-popups"
            style={{ pointerEvents: 'none' }} // Pass clicks to the anchor tag
          />
        </>
      ) : (
        <iframe
          srcDoc={`
            <!DOCTYPE html>
            <html lang="en">
              <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <base target="_blank">
                <style>
                  html, body { margin:0; padding:0; width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:transparent; overflow:hidden; }
                  img, iframe, video { max-width:100%; max-height:100%; object-fit:contain; }
                </style>
              </head>
              <body>${trimmedCode}</body>
            </html>
          `}
          title="ad-frame-html"
          className="w-full h-full border-none bg-transparent"
          sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-downloads"
        />
      )}
    </div>
  );
};

export default OnClickAAd;