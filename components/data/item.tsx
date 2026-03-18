type Props = {
  title: string;
  type: "audio" | "text";
};
export default function ItemData({ data }: { data: Props }) {
  return (
    <div>
      <div
        style={{
          fontFamily: "'Rajdhani', sans-serif",
          fontSize: 26,
          fontWeight: 700,
          letterSpacing: "0.03em",
          lineHeight: 1.2,
        }}
      >
        {data.title}
        <hr />
      </div>
    </div>
  );
}
