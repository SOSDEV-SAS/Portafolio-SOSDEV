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
        <Image src="/assets/sosdev-connected-systems.webp" alt="" width={1536} height={1024} sizes="(max-width: 900px) 100vw, 52vw" priority />
        <span className="artwork-caption">SOSDEV / {coreLabel}</span>
      </div>
      <ol className="system-legend">
        {nodes.map((node, index) => <li key={node}><span>{String(index + 1).padStart(2, "0")}</span>{node}</li>)}
      </ol>
    </figure>
  );
}
