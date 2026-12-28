import clsx from "clsx";

// Stands in for a missing photo: the building's floors, drawn from "B4–11F".
// Solid lines are above the ground, dashed ones below it.
const FloorSketch = ({ floors, className }) => {
  const above = Number(floors.match(/(\d+)F/)?.[1] ?? 1);
  const below = Number(floors.match(/B(\d+)/)?.[1] ?? 0);
  const height = Math.min(14, 220 / (above + below));
  const top = (300 - height * (above + below)) / 2;
  const ground = top + height * above;
  const bottom = ground + height * below;
  const lines = (count, start, from, to) =>
    Array.from({ length: count }, (_, i) => `M${from} ${start + height * (i + 1)}H${to}`).join("");

  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={clsx("bg-gradient-to-b from-midnight-700 to-midnight-950 fill-none stroke-bronze-500", className)}
    >
      <rect x="140" y={top} width="120" height={ground - top} className="fill-bronze-500/10" strokeWidth="1.5" />
      <path d={lines(above - 1, top, 140, 260)} strokeOpacity="0.45" />
      <path d={`M170 ${top}V${ground}M200 ${top}V${ground}M230 ${top}V${ground}`} strokeOpacity="0.2" />
      <path d={`M36 ${ground}H364`} />
      {below > 0 && (
        <g strokeDasharray="3 4" strokeOpacity="0.5">
          <path d={`M106 ${ground}V${bottom}H294V${ground}`} />
          <path d={lines(below - 1, ground, 106, 294)} />
        </g>
      )}
      <g className="fill-bronze-400 stroke-none text-[13px] font-semibold">
        <text x="272" y={top + 11}>{above}F</text>
        {below > 0 && <text x="306" y={bottom}>B{below}</text>}
      </g>
    </svg>
  );
};

const ProjectPhoto = ({ property, className, eager = false }) => {
  const classes = clsx("size-full object-cover", className);
  if (!property.image) return <FloorSketch floors={property.en.floors} className={classes} />;

  // The old collages were cached under the same filenames as the single photos.
  return (
    <img
      src={`${property.image}?v=2`}
      alt={property.title}
      className={classes}
      loading={eager ? "eager" : "lazy"}
      onError={(e) => { e.currentTarget.style.display = "none"; }}
    />
  );
};

export default ProjectPhoto;
