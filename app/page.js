"use client";

import { useState } from "react";
import { SITE_CONFIG } from "@/lib/site-config";

const metrics = [
  { value: "42", label: "Open conversations", trend: "8 need review" },
  { value: "11m", label: "Median first response", trend: "Down 18%" },
  { value: "94%", label: "SLA coverage", trend: "Across all channels" }
];

const workflow = [
  { title: "Capture", text: "Validate every inquiry at the edge before it enters your workflow." },
  { title: "Prioritize", text: "Surface urgent language so the right requests move first." },
  { title: "Route", text: "Send structured context to email, CRM, and WhatsApp adapters." }
];

const initialForm = {
  name: "",
  phone: "",
  email: "",
  company: "",
  service: "",
  message: "",
  website: ""
};

export default function HomePage() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState(null);

  function onChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("loading");
    setFeedback("");
    setWhatsappUrl(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The inquiry could not be sent.");

      setStatus("success");
      setFeedback("Inquiry accepted. We’ll route it to the configured channels.");
      setWhatsappUrl(data.whatsappUrl);
      setForm(initialForm);
    } catch (error) {
      setStatus("error");
      setFeedback(error instanceof Error ? error.message : "The inquiry could not be sent.");
    }
  }

  return (
    <main>
      <nav className="nav shell" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="FlowPilot home">
          <span className="brand-mark">F</span>
          FlowPilot
        </a>
        <div className="nav-links">
          <a href="#workflow">Workflow</a>
          <a href="#contact">Contact</a>
          <a className="button button-small" href="#contact">Route an inquiry</a>
        </div>
      </nav>

      <section className="hero shell" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Customer operations, in motion</p>
          <h1>Turn every customer signal into a clear next step.</h1>
          <p className="lede">
            FlowPilot is a portfolio implementation of a focused operations layer: capture,
            prioritize, and route inbound leads without losing the human context.
          </p>
          <div className="hero-actions">
            <a className="button" href="#contact">Try the lead flow <span>→</span></a>
            <a className="text-link" href="#workflow">Explore the architecture <span>↓</span></a>
          </div>
          <p className="demo-note">Demonstration project — not a live SaaS product.</p>
        </div>

        <div className="dashboard" aria-label="Example operations dashboard">
          <div className="dashboard-head">
            <div>
              <p className="mini-label">Operations pulse</p>
              <h2>Good morning, team.</h2>
            </div>
            <span className="live-pill"><i /> Live view</span>
          </div>
          <div className="metric-grid">
            {metrics.map((metric) => (
              <article className="metric" key={metric.label}>
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
                <small>{metric.trend}</small>
              </article>
            ))}
          </div>
          <div className="queue">
            <div className="queue-head"><span>Priority queue</span><span>Owner</span></div>
            {[
              ["Production access blocked", "High", "Support"],
              ["Onboarding plan review", "Normal", "Success"],
              ["Integration partnership", "Normal", "Growth"]
            ].map(([title, priority, owner]) => (
              <div className="queue-row" key={title}>
                <span className={`priority ${priority.toLowerCase()}`}>{priority}</span>
                <strong>{title}</strong>
                <span>{owner}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="workflow-section" id="workflow">
        <div className="shell">
          <p className="eyebrow"><span /> One focused workflow</p>
          <div className="section-heading">
            <h2>Small surface. Thoughtful boundaries.</h2>
            <p>Designed around a real operational path, with adapters where infrastructure choices belong.</p>
          </div>
          <div className="workflow-grid">
            {workflow.map((item, index) => (
              <article key={item.title}>
                <span className="step">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section shell" id="contact">
        <div className="contact-copy">
          <p className="eyebrow"><span /> Test the pipeline</p>
          <h2>Give the workflow a realistic signal.</h2>
          <p>
            Submit a sample customer inquiry. The API validates and prioritizes it, then calls
            only the adapters configured in your environment.
          </p>
          <ul>
            <li><i>✓</i> Strict field and payload limits</li>
            <li><i>✓</i> Escaped email content</li>
            <li><i>✓</i> Replaceable delivery adapters</li>
          </ul>
        </div>

        <form className="lead-form" onSubmit={handleSubmit}>
          <div className="field-grid">
            <label>
              Name
              <input name="name" value={form.name} onChange={onChange} maxLength={100} required />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" value={form.phone} onChange={onChange} maxLength={20} required />
            </label>
          </div>
          <div className="field-grid">
            <label>
              Work email
              <input name="email" type="email" value={form.email} onChange={onChange} maxLength={254} />
            </label>
            <label>
              Company
              <input name="company" value={form.company} onChange={onChange} maxLength={120} />
            </label>
          </div>
          <label>
            Request type
            <select name="service" value={form.service} onChange={onChange} required>
              <option value="">Select a request</option>
              {SITE_CONFIG.serviceKeywords.map((service) => (
                <option key={service}>{service}</option>
              ))}
            </select>
          </label>
          <label>
            What can we help with?
            <textarea name="message" value={form.message} onChange={onChange} maxLength={1500} required />
          </label>
          <input
            className="honeypot"
            name="website"
            value={form.website}
            onChange={onChange}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
          <button className="button submit" type="submit" disabled={status === "loading"}>
            {status === "loading" ? "Routing…" : "Submit inquiry"} <span>→</span>
          </button>
          <p className={`form-status ${status}`} aria-live="polite">{feedback}</p>
          {whatsappUrl ? (
            <a className="whatsapp-link" href={whatsappUrl} target="_blank" rel="noreferrer">
              Continue the conversation on WhatsApp ↗
            </a>
          ) : null}
        </form>
      </section>

      <footer className="footer">
        <div className="shell">
          <a className="brand" href="#top"><span className="brand-mark">F</span>FlowPilot</a>
          <p>Customer operations portfolio project. Built to demonstrate secure integration patterns.</p>
        </div>
      </footer>
    </main>
  );
}
