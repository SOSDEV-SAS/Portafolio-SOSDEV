import Image from "next/image";

export default function SystemMap({
  label,
  title,
  nodes,
  coreLabel,
}: {
  label: string;
  title: string;
  nodes: string[];
  coreLabel: string;
}) {
  return (
    <figure
      className="system-map"
      aria-labelledby="system-map-title"
    >
      <figcaption className="system-map-caption">
        <span>{label}</span>
        <strong id="system-map-title">{title}</strong>
      </figcaption>

      <div className="system-artwork">
        <picture><source media="(max-width: 760px)" srcSet="/assets/sosdev-connected-systems-768.webp" /><Image src="/assets/sosdev-connected-systems.webp" alt="" width={3840} height={2560} sizes="(max-width: 900px) 100vw, 52vw" priority /></picture>
        <span className="artwork-caption">SOSDEV / {coreLabel}</span>
      </div>
      <ol className="system-legend">
        {nodes.map((node, index) => <li key={node}><span>{String(index + 1).padStart(2, "0")}</span>{node}</li>)}
      </ol>
    </figure>
  );
}
