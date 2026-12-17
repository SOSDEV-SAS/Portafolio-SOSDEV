import Link from "next/link";
import { getPath, type Locale } from "../site-config";
import { specialistServices } from "../specialist-services";

export default function SpecialistCatalog({ locale, pricing = false }: { locale: Locale; pricing?: boolean }) {
  const es = locale === "es";
  const money = new Intl.NumberFormat(es ? "es-CO" : "en-US");
  return (
    <section className="content-section section-shell">
      <div className="section-heading"><h2>{es ? "Servicios especializados" : "Specialist services"}</h2></div>
      {pricing && <p>{es ? "Tarifas por hora en pesos colombianos. Acordamos entregables y estimamos las horas del proyecto antes de iniciar." : "Hourly rates in Colombian pesos. We agree on deliverables and estimate hours before work begins."}</p>}
      <div className="specialist-grid">
        {specialistServices.map((service) => (
          <article className="specialist" key={service.id} data-reveal>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={service.path} /></svg>
            <div><h3>{service.name[locale]}</h3><p>{service.description[locale]}</p>
              {pricing && <strong>{money.format(service.hourlyCOP)} COP / {es ? "hora" : "hour"}</strong>}
              <Link className="text-link" href={`${getPath(locale, "contact")}?service=${service.id}`} aria-label={`${es ? "Cotizar" : "Request pricing for"} ${service.name[locale]}`}>{es ? "Solicitar cotización" : "Request a quote"} ↗</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
