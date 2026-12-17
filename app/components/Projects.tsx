import Image from "next/image";
import type { Locale } from "../site-config";

export default function Projects({ locale }: { locale: Locale }) {
  const es = locale === "es";
  return (
    <section id="projects" className="content-section section-shell">
      <div className="section-heading"><h1>{es ? "Proyectos realizados" : "Completed projects"}</h1></div>
      <div className="project-grid">
        <article data-reveal>
          <a className="project-art landing-art" href="https://aventra.sosdev.com.co/" aria-label={es ? "Visitar Aventra web" : "Visit Aventra online"}>
            <Image src="/assets/aventra-landing.webp" width={2160} height={1350} alt={es ? "Portada de Aventra con un motociclista en carretera" : "Aventra landing page featuring a rider on the road"} />
          </a>
          <span className="eyebrow">{es ? "Sitios web" : "Websites"}</span>
          <h3><a href="https://aventra.sosdev.com.co/">Aventra web ↗</a></h3>
          <p>{es ? "Una landing que recorre la historia de una moto y presenta las Rodadas de Aventra." : "A scrolling journey through motorcycle ownership and group rides."}</p>
        </article>
        <article data-reveal>
          <div className="project-art phone-art">
            <Image src="/assets/aventra-garage.webp" width={720} height={1624} alt={es ? "Garaje de Aventra con kilometraje y mantenimiento" : "Aventra garage with mileage and maintenance records"} />
            <Image src="/assets/aventra-community.webp" width={720} height={1624} alt={es ? "Comunidad de Aventra con el foro y las Rodadas" : "Aventra community with its forum and group rides"} />
          </div>
          <span className="eyebrow">{es ? "Aplicaciones Android" : "Android applications"}</span>
          <h3>Aventra Android</h3>
          <p>{es ? "El garaje reúne el kilometraje y los cuidados de la moto. Desde Comunidad, los motociclistas acceden al foro y a las Rodadas." : "The garage keeps mileage and motorcycle care in one place. Riders access the forum and group rides from Community."}</p>
        </article>
      </div>
    </section>
  );
}
