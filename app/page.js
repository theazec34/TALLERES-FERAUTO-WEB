"use client";

import { useMemo, useState } from "react";
import { SITE_CONFIG } from "@/lib/site-config";

const services = SITE_CONFIG.serviceKeywords;

const testimonials = [
  {
    name: "Isa Hidalgo Benítez",
    text: "Buen servicio, calidad y trato excelente. ¡¡Recomendable sin duda!!"
  },
  {
    name: "Elena Hidalgo Flores",
    text: "Recomienda Talleres Ferauto Castuera."
  },
  {
    name: "Isabel Fernández González",
    text: "Cliente verificada en opiniones públicas."
  }
];

const galleryItems = [
  {
    id: "restauracion-1",
    src: "/images/restauracion-1.png",
    title: "Preparación de carrocería",
    text: "Trabajo de lijado y preparación completa para pintura."
  },
  {
    id: "restauracion-2",
    src: "/images/restauracion-2.png",
    title: "Cabina de pintura",
    text: "Proceso de imprimación en restauración de furgoneta clásica."
  },
  {
    id: "restauracion-3",
    src: "/images/restauracion-3.png",
    title: "Lateral en fase de restauración",
    text: "Control de superficie para acabado uniforme."
  },
  {
    id: "restauracion-final-1",
    src: "/images/restauracion-final-1.png",
    title: "Resultado final",
    text: "Pintura final brillo intenso y acabado profesional."
  },
  {
    id: "restauracion-final-2",
    src: "/images/restauracion-final-2.png",
    title: "Acabado interior y trasero",
    text: "Detalle de terminación de carrocería restaurada."
  },
  {
    id: "multimedia-1",
    src: "/images/multimedia-1.png",
    title: "Instalación multimedia",
    text: "Integración de pantalla y sistema multimedia."
  },
  {
    id: "multimedia-2",
    src: "/images/multimedia-2.png",
    title: "Cámara de marcha atrás",
    text: "Calibración de líneas de guiado y visión trasera."
  },
  {
    id: "mantenimiento",
    src: "/images/mantenimiento.png",
    title: "Mantenimiento preventivo",
    text: "Cambio de aceite y revisión para mayor vida del motor."
  }
];

const openingHours = SITE_CONFIG.openingHours;

const baseWhatsApp = `https://wa.me/${SITE_CONFIG.phones.whatsappE164}`;

function GalleryImage({ item }) {
  const [src, setSrc] = useState(item.src);
  return (
    <img
      src={src}
      alt={item.title}
      loading="lazy"
      className="aspect-square w-full object-cover"
      onError={() => setSrc(`/api/gallery/${item.id}`)}
    />
  );
}

export default function HomePage() {
  const [form, setForm] = useState({
    nombre: "",
    telefono: "",
    email: "",
    vehiculo: "",
    servicio: "",
    mensaje: "",
    website: ""
  });
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");

  const jsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "AutoRepair",
      name: SITE_CONFIG.businessName,
      telephone: "+34 924 76 17 15",
      address: {
        "@type": "PostalAddress",
        streetAddress: SITE_CONFIG.address.street,
        addressLocality: SITE_CONFIG.address.city,
        addressRegion: SITE_CONFIG.address.region,
        addressCountry: SITE_CONFIG.address.country
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "09:00",
          closes: "14:00"
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "16:00",
          closes: "20:00"
        }
      ],
      url: SITE_CONFIG.siteUrl,
      sameAs: [baseWhatsApp]
    }),
    [baseWhatsApp]
  );

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleLogoClick = (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("loading");
    setFeedback("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "No se pudo generar la reserva");
      }

      setStatus("success");
      setFeedback("Solicitud registrada. Abriendo WhatsApp...");
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      setStatus("error");
      setFeedback(error.message);
    }
  };

  return (
    <>
      <main>
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-md">
          <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-2.5 md:py-3">
            <div className="flex items-center gap-3">
              <a href="#" onClick={handleLogoClick} className="shrink-0">
                <span className="block h-11 w-28 overflow-hidden rounded-md bg-white sm:h-12 sm:w-32 md:h-14 md:w-40 lg:h-16 lg:w-48">
                  <img
                    src="/api/gallery/logo"
                    alt="Logo Talleres Ferauto"
                    className="h-full w-full object-cover object-left-top"
                  />
                </span>
              </a>
              <div>
                <a href="#" onClick={handleLogoClick} className="block font-bold text-slate-900">
                  {SITE_CONFIG.businessName}
                </a>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Mecanica, electricidad, chapa y pintura
                </p>
              </div>
            </div>
            <div className="hidden items-center gap-5 text-sm md:flex">
              <a href="#servicios" className="hover:text-ferauto-600">
                Servicios
              </a>
              <a href="#opiniones" className="hover:text-ferauto-600">
                Opiniones
              </a>
              <a href="#presupuesto" className="hover:text-ferauto-600">
                Reservas
              </a>
              <a href="tel:+34924761715" className="font-semibold text-ferauto-600 hover:text-ferauto-900">
                Llamar ahora
              </a>
              <a
                href="#presupuesto"
                className="rounded-full bg-ferauto-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-ferauto-600"
              >
                Solicitar cita
              </a>
            </div>
            <a
              href="#presupuesto"
              className="rounded-full bg-ferauto-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-ferauto-600 md:hidden"
            >
              Solicitar cita
            </a>
          </nav>
        </header>

        <section id="inicio" className="bg-gradient-to-b from-orange-100/50 to-slate-50">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ferauto-600">
                Taller de confianza
              </p>
              <h1 className="text-4xl font-black leading-tight text-slate-900 md:text-5xl">
                Reparación y mantenimiento profesional para tu coche
              </h1>
              <p className="mt-5 max-w-xl text-slate-600">
                Atención cercana, diagnóstico preciso y presupuesto claro. Contacta con nuestro
                agente de reservas para agendar tu visita por WhatsApp en minutos.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#presupuesto"
                  className="rounded-full bg-ferauto-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ferauto-600"
                >
                  Solicitar presupuesto
                </a>
                <a
                  href={`${baseWhatsApp}?text=Hola%20Talleres%20Ferauto%2C%20quiero%20reservar%20cita`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-ferauto-600 hover:text-ferauto-600"
                >
                  Hablar por WhatsApp
                </a>
              </div>
            </div>

            <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold">Contacto y horario</h2>
              <p className="mt-3 text-sm text-slate-600">
                <span className="font-semibold text-slate-800">Tel. fijo:</span> 924 76 17 15
              </p>
              <p className="text-sm text-slate-600">
                <span className="font-semibold text-slate-800">WhatsApp:</span> 647 952 037
              </p>
              <p className="mt-3 text-sm text-slate-600">
                {SITE_CONFIG.address.street}, {SITE_CONFIG.address.city}, {SITE_CONFIG.address.region}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                {openingHours.map((row) => (
                  <li key={row.day} className="flex justify-between gap-4">
                    <span className="font-semibold">{row.day}</span>
                    <span>{row.value}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        <section id="servicios" className="relative overflow-hidden py-16">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-amber-50 via-orange-50 to-white" />
          <div className="pointer-events-none absolute -left-24 top-8 h-56 w-56 rounded-full bg-orange-200/35 blur-3xl" />
          <div className="pointer-events-none absolute right-0 top-16 h-72 w-72 rounded-full bg-amber-100/60 blur-3xl" />
          <div className="pointer-events-none absolute bottom-4 left-1/3 h-44 w-44 rounded-full bg-rose-100/40 blur-3xl" />

          <div className="relative mx-auto w-full max-w-6xl px-4">
            <h2 className="text-3xl font-black text-slate-900">Servicios</h2>
            <p className="mt-3 max-w-3xl text-slate-700">
              Cubrimos las necesidades mecánicas más frecuentes del día a día y las averías más
              complejas con equipos de diagnosis profesionales.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <article
                  key={service}
                  className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-sm backdrop-blur"
                >
                  <h3 className="text-lg font-semibold text-slate-900">{service}</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Servicio realizado por profesionales con enfoque en seguridad y durabilidad.
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="trabajos" className="bg-white py-14">
          <div className="mx-auto w-full max-w-6xl px-4">
            <h2 className="text-3xl font-black text-slate-900">Trabajos reales</h2>
            <p className="mt-3 max-w-3xl text-slate-600">
              Estos son ejemplos reales de restauración, pintura, electrónica y mantenimiento
              realizados por el equipo de Talleres Ferauto.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryItems.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                >
                  <GalleryImage item={item} />
                  <div className="p-4">
                    <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="opiniones" className="bg-slate-100 py-14">
          <div className="mx-auto w-full max-w-6xl px-4">
            <h2 className="text-3xl font-black text-slate-900">Opiniones</h2>
            <p className="mt-3 text-slate-600">Recomendado por el 86% (6 opiniones públicas).</p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {testimonials.map((testimonial) => (
                <blockquote
                  key={testimonial.name}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <p className="text-slate-700">"{testimonial.text}"</p>
                  <cite className="mt-3 block text-sm font-semibold not-italic text-slate-900">
                    {testimonial.name}
                  </cite>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        <section id="presupuesto" className="mx-auto w-full max-w-6xl px-4 py-14">
          <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="mb-2 inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ferauto-700">
                Respuesta rapida
              </p>
              <h2 className="text-3xl font-black text-slate-900">
                Reserva tu cita y recibe presupuesto sin compromiso
              </h2>
              <p className="mt-3 text-slate-600">
                Cuéntanos qué le pasa a tu coche y nuestro equipo te responde con una propuesta
                clara, tiempos estimados y disponibilidad por WhatsApp.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                <li>Diagnostico profesional y trato cercano.</li>
                <li>Precios transparentes antes de intervenir.</li>
                <li>Seguimiento agil por telefono y WhatsApp.</li>
              </ul>
              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <img
                  src="/api/gallery/equipo-taller"
                  alt="Equipo de Talleres Ferauto trabajando en motor"
                  className="h-56 w-full object-cover md:h-64"
                />
              </div>
            </div>
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Nombre
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    type="text"
                    name="nombre"
                    value={form.nombre}
                    onChange={onChange}
                    required
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Teléfono
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    type="tel"
                    name="telefono"
                    value={form.telefono}
                    onChange={onChange}
                    required
                  />
                </label>
              </div>
              <div className="mt-4">
                <label className="text-sm font-medium text-slate-700">
                  Email (opcional)
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={onChange}
                    placeholder="tu@email.com"
                  />
                </label>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Vehículo
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    type="text"
                    name="vehiculo"
                    value={form.vehiculo}
                    onChange={onChange}
                    placeholder="Ej: Seat Ibiza 1.6 TDI"
                    required
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Servicio
                  <select
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    name="servicio"
                    value={form.servicio}
                    onChange={onChange}
                    required
                  >
                    <option value="">Selecciona...</option>
                    {services.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="mt-4 block text-sm font-medium text-slate-700">
                Describe el problema
                <textarea
                  className="mt-1 min-h-32 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  name="mensaje"
                  value={form.mensaje}
                  onChange={onChange}
                  placeholder="Ruido al frenar, revisión, luz motor, etc."
                  required
                />
              </label>
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={onChange}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <button
                type="submit"
                disabled={status === "loading"}
                className="mt-5 rounded-full bg-ferauto-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ferauto-600 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {status === "loading" ? "Preparando agente..." : "Enviar al agente por WhatsApp"}
              </button>

              {feedback ? (
                <p
                  className={`mt-3 text-sm ${
                  status === "error" ? "text-red-600" : "text-emerald-700"
                  }`}
                >
                  {feedback}
                </p>
              ) : null}
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-slate-900">{SITE_CONFIG.businessName}</p>
          <p>924 76 17 15 · 647 952 037 · {SITE_CONFIG.address.street}, {SITE_CONFIG.address.city}</p>
        </div>
      </footer>

      <a
        href={`${baseWhatsApp}?text=Hola%20Talleres%20Ferauto%2C%20quiero%20gestionar%20una%20reserva`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-4 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-600"
      >
        WhatsApp
      </a>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
