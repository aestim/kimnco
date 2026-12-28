// The heading of a section, or of a whole page with as="h1".
const SectionHeader = ({ as: Heading = "h2", eyebrow, title, description, light = false }) => (
  <div>
    {eyebrow && (
      <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-bronze-500">
        {eyebrow}
      </p>
    )}
    <Heading className={`heading ${light ? "text-midnight-800" : "text-silver-100"}`}>
      {title}
    </Heading>
    {description && (
      <p className="mt-5 max-w-2xl text-pretty break-keep text-lg leading-relaxed text-silver-400">
        {description}
      </p>
    )}
  </div>
);

export default SectionHeader;
