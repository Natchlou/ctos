export default function Status({ is_completed }: { is_completed: boolean }) {
  if (is_completed) {
    return (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-yellow-400"
      >
        {/* Hexagone extérieur (contour) */}
        <path d="M12 2l9 4.5v11L12 22l-9-4.5v-11L12 2z" />
        {/* Hexagone intérieur (plein) */}
        <path
          d="M12 8l4 2v4l-4 2-4-2v-4l4-2z"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    );
  }

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      className="text-blue-400"
    >
      <path d="M12 2l9 4.5v11L12 22l-9-4.5v-11L12 2z" />
    </svg>
  );
}
