import React from 'react';

/**
 * Deterministic inline SVG matrix for offline-safe QR credential display.
 * Encodes a stable visual pattern derived from the credential's SHA-256 qrToken.
 */
export const QrMatrix: React.FC<{ token: string; size?: number }> = ({ token, size = 104 }) => {
  const cells = 15;
  const rects: React.ReactElement[] = [];

  const isFinder = (r: number, c: number) => {
    const inBox = (br: number, bc: number) => r >= br && r < br + 5 && c >= bc && c < bc + 5;
    if (inBox(0, 0) || inBox(0, cells - 5) || inBox(cells - 5, 0)) {
      const lr = r < 5 ? r : r - (cells - 5);
      const lc = c < 5 ? c : c - (cells - 5);
      const border = lr === 0 || lr === 4 || lc === 0 || lc === 4;
      const center = lr === 2 && lc === 2;
      return border || center;
    }
    return null;
  };

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const f = isFinder(r, c);
      let on = false;
      if (f !== null) {
        on = f;
      } else {
        const ch = token.charCodeAt((r * cells + c) % Math.max(1, token.length)) || 0;
        on = ((ch + r * 3 + c * 7) % 2) === 0;
      }
      if (on) {
        rects.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} />);
      }
    }
  }

  return (
    <div
      className="inline-block bg-white p-2 rounded border border-[#222D2A]/15"
      aria-label={`QR verification code ${token.slice(0, 8)}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${cells} ${cells}`}
        className="fill-[#164B43]"
        role="img"
      >
        {rects}
      </svg>
    </div>
  );
};
