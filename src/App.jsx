import React, { useMemo, useState } from "react";
import { valuesOf } from "./data.js";
import { money, priceCents } from "./content.js";
import { useOrder } from "./useOrder.js";
import OrderControls from "./OrderControls.jsx";
import Photo from "./Photo.jsx";
import { useContent } from "./useContent.js";
import { categoryPath, productPath } from "./catalog-pages.js";

export function Icon({ name, size = 22, ...props }) {
  const paths = {
    bag: (
      <>
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),
    heart: <path d="M12 20 3.8 12A5 5 0 0 1 12 5.4 5 5 0 0 1 20.2 12Z" />,
    gift: (
      <>
        <path d="M4 10h16v11H4zM3 6h18v4H3zM12 6v15" />
        <path d="M12 6C3 7 5 0 9 3l3 3Zm0 0c9 1 7-6 3-3l-3 3Z" />
      </>
    ),
    flower: (
      <>
        <path d="M12 14v8m0-4c-5 0-6-4-6-4 4 0 6 1 6 4Zm0 2c5 0 6-4 6-4-4 0-6 1-6 4Z" />
        <path d="M12 4c-5-7-10 1-5 4-6 4 1 10 5 5 4 5 11-1 5-5 5-3 0-11-5-4Z" />
        <circle cx="12" cy="8" r="2" />
      </>
    ),
    chat: (
      <>
        <path d="M21 11a9 9 0 0 1-13 8l-5 2 1-5a9 9 0 1 1 17-5Z" />
        <path d="M8 9h8M8 13h5" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    chevron: <path d="m7 10 5 5 5-5" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
function FlowerMark({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
    >
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cx="50"
          cy="32"
          rx="14"
          ry="25"
          transform={"rotate(" + angle + " 50 50)"}
        />
      ))}
      <circle cx="50" cy="50" r="6" />
    </svg>
  );
}
function Brand({ business }) {
  return (
    <a
      className="brand"
      href="#inicio"
      aria-label={business.nombre + ", inicio"}
    >
      <img
        className="brand-logo"
        src="/media/logo-web.webp"
        alt={business.nombre + " · " + business.descriptor}
        width="1774"
        height="887"
      />
    </a>
  );
}
const orderBy = (a, b) => Number(a.orden) - Number(b.orden);

export default function App() {
  const content = useContent();
  const business = valuesOf(content.negocio.rows);
  const hero = valuesOf(content.portada.rows);
  const info = valuesOf(content.informacion.rows);
  const categories = content.categorias.rows
    .filter((row) => row.visible === "SI")
    .sort(orderBy);
  const products = content.productos.rows.filter(
    (row) =>
      row.visible === "SI" &&
      categories.some((category) => category.id === row.categoria),
  );
  const questions = content.preguntas.rows
    .filter((row) => row.visible === "SI")
    .sort(orderBy);
  const [category, setCategory] = useState("todos");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("seleccion");
  const [mobileNav, setMobileNav] = useState(false);
  const order = useOrder(products, business);
  const {count,quantities,change} = order;
  const stale = Object.entries(content).filter(([, value]) => value.stale);
  const activeCategory =
    category === "todos" || categories.some((item) => item.id === category)
      ? category
      : "todos";
  const filtered = useMemo(
    () =>
      products
        .filter(
          (product) =>
            (activeCategory === "todos" ||
              product.categoria === activeCategory) &&
            (product.nombre + " " + product.descripcion)
              .toLocaleLowerCase("es")
              .includes(query.toLocaleLowerCase("es").trim()),
        )
        .sort((a, b) => {
          if (sort === "nombre") return a.nombre.localeCompare(b.nombre, "es");
          return (
            Number(b.destacado === "SI") - Number(a.destacado === "SI") ||
            orderBy(a, b)
          );
        }),
    [products, activeCategory, query, sort],
  );

  function openOrder() {
    setMobileNav(false);
    order.openOrder();
  }
  function selectCategory(id) {
    setCategory(id);
    setQuery("");
  }

  return (
    <>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <div className="announcement-bar">
        <span>Flores para tus momentos especiales.</span>
        <span className="demo-label">
          Florería Ángeles · Arequipa
        </span>
      </div>
      <header className="header" id="inicio">
        <div className="container header-inner">
          <Brand business={business} />
          <nav
            aria-label="Navegación principal"
            className={mobileNav ? "nav is-open" : "nav"}
          >
            <a href="#coleccion" onClick={() => setMobileNav(false)}>
              Los arreglos
            </a>
            <a href="#esencia" onClick={() => setMobileNav(false)}>
              La florería
            </a>
            <a href="#preguntas" onClick={() => setMobileNav(false)}>
              Cómo pedir
            </a>
          </nav>
          <div className="header-actions">
            <button
              className="cart-button"
              onClick={openOrder}
              aria-label={"Abrir mi pedido, " + count + " productos"}
            >
              <Icon name="bag" size={20} />
              <span>Mi pedido</span>
              <b>{count}</b>
            </button>
            <button
              className="menu-toggle icon-button"
              aria-label={mobileNav ? "Cerrar navegación" : "Abrir navegación"}
              aria-expanded={mobileNav}
              onClick={() => setMobileNav(!mobileNav)}
            >
              <Icon name={mobileNav ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      <main id="contenido">
        <section className="hero container" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="short-rule" />
              {hero.etiqueta}
            </p>
            <h1 id="hero-title">
              {hero.titulo}
              <br />
              <em>{hero.acento}</em>
            </h1>
            <p className="hero-description">{hero.descripcion}</p>
            <a className="button button-primary" href="#coleccion">
              {hero.boton}
              <Icon name="flower" size={20} />
            </a>
            <p className="hero-caption">
              Para los grandes días.
              <br />Y los pequeños también.
            </p>
          </div>
          <div className="hero-art">
            <div className="hero-backdrop" />
            <div className="hero-main-photo">
              <Photo
                image="rosas4"
                sizes="(max-width: 760px) 240px, 305px"
                alt="Cálido Amor: rosas rojas y lilium, imagen referencial recreada con IA"
                priority
              />
              <span className="photo-label">
                Cálido Amor <i>· rosas & lilium</i>
              </span>
            </div>
            <div className="hero-secondary-photo">
              <Photo
                image="tulipanes6"
                sizes="(max-width: 760px) 185px, 226px"
                alt="Tulipanes de colores: imagen referencial recreada con IA"
                priority
              />
              <span className="photo-label">Para alegrarle el día.</span>
            </div>
            <div className="floral-seal">
              <FlowerMark />
              <span>Flores & Detalles</span>
            </div>
            <div className="hero-image-note">
              <span>ÁNGELES · AREQUIPA</span>
              <p>{hero.nota}</p>
            </div>
          </div>
        </section>
        <div className="gesture-strip">
          <div className="container gesture-inner">
            <span>
              <Icon name="flower" />
              Rosas y tulipanes
            </span>
            <span>
              <Icon name="gift" />
              Detalles personalizados
            </span>
            <span>
              <Icon name="chat" />
              Consultas por WhatsApp
            </span>
          </div>
        </div>

        <section
          className="collection container section"
          id="coleccion"
          aria-labelledby="collection-title"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">ELIGE TU DETALLE</p>
              <h2 id="collection-title">
                Flores para <em>cada ocasión.</em>
              </h2>
            </div>
            <p>
              Una selección del catálogo de Ángeles.
              <br />
              Precios y disponibilidad por confirmar.
            </p>
          </div>
          <div className="catalog-tools">
            <nav className="filters" aria-label="Categorías del catálogo">
              <a href="/#coleccion" aria-current={activeCategory === "todos" ? "true" : undefined} onClick={event => { event.preventDefault(); selectCategory("todos"); }}>Todos los arreglos</a>
              {categories.map(item => <a key={item.id} href={categoryPath(item.id)} aria-current={activeCategory === item.id ? "true" : undefined} onClick={event => { if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) { event.preventDefault(); selectCategory(item.id); } }}>{item.nombre}</a>)}
            </nav>
            <label className="search">
              <Icon name="search" size={18} />
              <span className="sr-only">Buscar arreglos</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Busca un detalle"
                maxLength={80}
              />
            </label>
          </div>
          <div className="catalog-meta">
            <p aria-live="polite">
              {filtered.length}{" "}
              {filtered.length === 1
                ? "arreglo para descubrir"
                : "arreglos para descubrir"}
            </p>
            <label className="sort">
              Ordenar:{" "}
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="seleccion">Nuestra selección</option>
                <option value="nombre">Nombre: A a Z</option>
              </select>
              <Icon name="chevron" size={15} />
            </label>
          </div>
          
          <div className="product-grid">
            {filtered.map((product) => (
              <article className="product" key={product.id}>
                <div className="product-image">
                  <Photo
                    image={product.imagen}
                    alt={
                      product.nombre +
                      " · recreación con IA basada en el catálogo de Ángeles"
                    }
                  />
                  {product.disponible === "NO" ? (
                    <span className="product-tag muted">
                      Por ahora, agotado
                    </span>
                  ) : (
                    product.destacado === "SI" && (
                      <span className="product-tag">Selección floral</span>
                    )
                  )}
                  <button
                    className="product-add"
                    aria-label={"Agregar " + product.nombre + " al pedido"}
                    disabled={
                      product.disponible !== "SI" ||
                      quantities[product.id] >= 99
                    }
                    onClick={() => change(product.id, 1)}
                  >
                    <Icon name="plus" />
                    {quantities[product.id] > 0 && (
                      <span>{quantities[product.id]}</span>
                    )}
                  </button>
                </div>
                <div className="product-heading">
                  <h3><a href={productPath(product.id)}>{product.nombre}</a></h3>
                  <span className="product-price">
                    {product.consultar_precio === "SI"
                      ? "Por cotizar"
                      : money(priceCents(product.precio))}
                  </span>
                </div>
                <p>{product.descripcion}</p>
              </article>
            ))}
          </div>
          {!filtered.length && (
            <div className="empty-state">
              <FlowerMark />
              <h3>No encontramos ese detalle.</h3>
              <p>Prueba otra búsqueda o explora la colección completa.</p>
              <button
                className="button button-secondary"
                onClick={() => selectCategory("todos")}
              >
                Ver todos los arreglos
              </button>
            </div>
          )}
        </section>

        <section
          className="essence"
          id="esencia"
          aria-labelledby="essence-title"
        >
          <div className="container essence-inner">
            <div className="essence-photo">
              <Photo
                image="girasoles1"
                sizes="(max-width: 760px) 256px, 321px"
                alt="Box Giramor con rosas amarillas y girasoles, imagen referencial recreada con IA"
              />
              <span>La belleza de los pequeños gestos.</span>
            </div>
            <div className="essence-copy">
              <FlowerMark />
              <p className="eyebrow">FLORES CON NOMBRE PROPIO</p>
              <h2 id="essence-title">{hero.historia_titulo}</h2>
              <p>{hero.historia_texto}</p>
              <a href="#coleccion" className="text-link">
                Encuentra tu próximo detalle
              </a>
            </div>
          </div>
        </section>

        <section
          className="section container how-to"
          aria-labelledby="how-title"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">DE TU IDEA A SU SONRISA</p>
              <h2 id="how-title">
                Regalar, <em>así de sencillo.</em>
              </h2>
            </div>
            <p>
              Elige con calma.
              <br />
              Coordina los detalles en una conversación.
            </p>
          </div>
          <div className="steps">
            <article>
              <Icon name="flower" size={30} />
              <h3>Encuentra ese arreglo</h3>
              <p>
                Explora la colección y agrega a tu pedido las flores que más te
                gusten.
              </p>
            </article>
            <article>
              <Icon name="heart" size={30} />
              <h3>Hazlo personal</h3>
              <p>
                Elige la fecha y escribe la dedicatoria que acompañará tu
                detalle.
              </p>
            </article>
            <article>
              <Icon name="chat" size={30} />
              <h3>Conversemos los detalles</h3>
              <p>
                Revisa el mensaje. La florería confirma disponibilidad, importe
                y entrega por WhatsApp.
              </p>
            </article>
          </div>
        </section>

        <section
          className="information-section"
          id="preguntas"
          aria-labelledby="questions-title"
        >
          <div className="container information-grid">
            <div className="info-copy">
              <p className="eyebrow">ANTES DE ENVIAR FLORES</p>
              <h2 id="questions-title">
                Los pequeños
                <br />
                <em>detalles importan.</em>
              </h2>
              <p>{info.reparto}</p>
              <p className="hours">
                <strong>Atención en tienda</strong>
                {info.horario}
              </p>
              <button className="text-link" onClick={openOrder}>
                Prepara tu consulta
              </button>
            </div>
            <div className="faq-list">
              {questions.map((item) => (
                <details key={item.id}>
                  <summary>
                    {item.pregunta}
                    <Icon name="plus" size={18} />
                  </summary>
                  <p>{item.respuesta}</p>
                </details>
              ))}
              <details>
                <summary>
                  ¿Con cuánto tiempo puedo pedir?
                  <Icon name="plus" size={18} />
                </summary>
                <p>{info.anticipacion}</p>
              </details>
              <details>
                <summary>
                  ¿Puedo incluir una dedicatoria?
                  <Icon name="plus" size={18} />
                </summary>
                <p>{info.personalizacion}</p>
              </details>
            </div>
          </div>
        </section>
        <section
          className="visit container section"
          aria-labelledby="visit-title"
        >
          <div>
            <p className="eyebrow">TE ESPERAMOS EN MIRAFLORES</p>
            <h2 id="visit-title">
              Un detalle cerca <em>de ti.</em>
            </h2>
          </div>
          <div>
            <p>{business.direccion}</p>
            <p>{business.ciudad}</p>
            <p className="contact-number">Teléfono: 951 263 140</p>
            <div className="visit-links">
              <a
                className="button button-secondary"
                href="https://www.google.com/maps/search/?api=1&query=Floreria+Angeles+Flores+y+Detalles+Arequipa"
                target="_blank"
                rel="noreferrer"
              >
                Ver ubicación en Maps ↗
              </a>
              <a
                className="text-link"
                href={business.instagram}
                target="_blank"
                rel="noreferrer"
              >
                Visita su Instagram ↗
              </a>
            </div>
          </div>
        </section>
        <section className="closing">
          <FlowerMark />
          <p>
            Siempre hay una buena razón
            <br />
            para <em>regalar flores.</em>
          </p>
          <a className="button button-primary" href="#coleccion">
            Descubre la colección
          </a>
        </section>
      </main>
      <footer className="footer">
        <div className="container">
          <div className="footer-main">
            <div>
              <Brand business={business} />
              <p>{business.presentacion}</p>
            </div>
            <div>
              <h3>Exploremos</h3>
              <a href="#coleccion">Los arreglos</a>
              <a href="#esencia">La florería</a>
              <a href="#preguntas">Preguntas frecuentes</a>
            </div>
            <div>
              <h3>Un poco más cerca</h3>
              <p>{business.ciudad}</p>
              {business.direccion && <p>{business.direccion}</p>}
              {business.instagram && (
                <a href={business.instagram} target="_blank" rel="noreferrer">
                  Instagram
                </a>
              )}
              <button onClick={openOrder}>Mi pedido</button>
            </div>
          </div>
          <div className="footer-bottom">
            <p>
              © {new Date().getFullYear()} {business.nombre} · Flores &amp; Detalles.
            </p>
            <p>Precios y disponibilidad por confirmar.</p>
          </div>
        </div>
      </footer>
      <div className="demo-ribbon">
        <span>CONSULTAS</span>
        <p>
          Consulta precios, disponibilidad y entrega por WhatsApp con Ángeles.
        </p>
      </div>
      <OrderControls order={order} Icon={Icon} />
    </>
  );
}
