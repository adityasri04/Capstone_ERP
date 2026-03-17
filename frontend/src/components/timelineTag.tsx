interface Props {
  date: string;
  title: string;
  color: string;
  lineColor?: string;
}

export default function TimelineTag({ date, title, color, lineColor }: Props) {
  return (
    <div className="ml-2 relative">
      <div className="h-4 w-4 -ml-2 rounded-full absolute" style={{ backgroundColor: color }} />
      <div className="p-4 pt-0 pb-6 border-l-2" style={{ borderColor: lineColor ?? color }}>
        <p className="leading-[14px] pb-2">{title}</p>
        {new Date(date).toLocaleDateString("en-IN", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })}
      </div>
    </div>
  );
}
