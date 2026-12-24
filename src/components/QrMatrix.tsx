import React, { useMemo } from 'react';
import QRCode from 'qrcode';

/**
 * Genuine ISO/IEC 18004 machine-readable QR code component rendered strictly via React JSX SVG rects
 * (no dangerouslySetInnerHTML). Encodes the full verification URL when provided (or falls back to
 * https://vivora-asia.vercel.app/?verify=<token>).
 */
export const QrMatrix: React.FC<{
  token: string;
  verifyUrl?: string;
  size?: number;
}> = ({ token, verifyUrl, size = 128 }) => {
  const payload = verifyUrl || `https://vivora-asia.vercel.app/?verify=${encodeURIComponent(token)}`;

  const matrix = useMemo(() => {
    try {
      const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
      const count = qr.modules.size;
      const rects: { x: number; y: number }[] = [];
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.modules.get(r, c)) {
            rects.push({ x: c, y: r });
          }
        }
      }
      return { count, rects };
    } catch {
      return { count: 1, rects: [] };
    }
  }, [payload]);

  const quietZone = 2;
  const viewSize = matrix.count + quietZone * 2;

  return (
    <div
      className="inline-block bg-white p-1.5 rounded border border-[#222D2A]/15"
      aria-label={`Scannable QR verification code for ${token}`}
      title={payload}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        shapeRendering="crispEdges"
        className="block"
        role="img"
      >
        <rect x={0} y={0} width={viewSize} height={viewSize} fill="#FFFFFF" />
        <g fill="#164B43">
          {matrix.rects.map((cell) => (
            <rect
              key={`${cell.x}-${cell.y}`}
              x={cell.x + quietZone}
              y={cell.y + quietZone}
              width={1}
              height={1}
            />
          ))}
        </g>
      </svg>
    </div>
  );
};
