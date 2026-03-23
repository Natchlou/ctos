type Props = {
  title: string;
  type: "audio" | "text";
  description: string;
};
export default function ItemData({ data }: { data: Props }) {
  return (
    <div className="p-4">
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
        <p className="mt-8">
          {data.description}
        </p>
      </div>
    </div>
  );
}
