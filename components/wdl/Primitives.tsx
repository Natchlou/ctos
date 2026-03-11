// /components/wdl/Primitives.tsx
import { T } from "./tokens";

export const Corner = ({ size = 10, color = T.orange, pos }: { size?: number, color?: string, pos: "tl" | "tr" | "bl" | "br" }) => {
  const styles: Record<string, React.CSSProperties> = {
    tl: { top: -1, left: -1, borderTop: `2px solid ${color}`, borderLeft: `2px solid ${color}` },
    tr: { top: -1, right: -1, borderTop: `2px solid ${color}`, borderRight: `2px solid ${color}` },
    bl: { bottom: -1, left: -1, borderBottom: `2px solid ${color}`, borderLeft: `2px solid ${color}` },
    br: { bottom: -1, right: -1, borderBottom: `2px solid ${color}`, borderRight: `2px solid ${color}` },
  };
  return <div style={{ position: "absolute", width: size, height: size, ...styles[pos] }} />;
};

export const HUDFrame = ({ children, color = T.orange, style = {} }: any) => (
  <div style={{ position: "relative", border: `1px solid ${color}33`, ...style }}>
    <Corner pos="tl" color={color} />
    <Corner pos="tr" color={color} />
    <Corner pos="bl" color={color} />
    <Corner pos="br" color={color} />
    {children}
  </div>
);

export const Scanlines = () => (
  <div style={{
    position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1,
    backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)"
  }} />
);