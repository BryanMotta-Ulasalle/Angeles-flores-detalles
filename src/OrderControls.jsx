import React from 'react'
import Photo from './Photo.jsx'
import { demoMode } from './data.js'
import { money, priceCents } from './content.js'

function localToday() {
  const date=new Date()
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
}
export default function OrderControls({order,Icon}) {
  const {count,details,preview,setPreview,announcement,orderWarning,dialog,closeButton,items,included,subtotal,hasCustom,message,whatsappUrl,change,openOrder,updateDetail}=order
  return <>
    {count>0 && <button className="floating-cart" onClick={openOrder} aria-label={`Ver mi pedido, ${count} productos`}><Icon name="bag" size={19}/><span>Ver mi pedido</span><b>{count}</b></button>}
    <span className="sr-only" role="status">{announcement}</span>
      <dialog
        className="order-dialog"
        ref={dialog}
        aria-labelledby="order-title"
        onClose={() => setPreview(false)}
      >
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">UN DETALLE MUY TUYO</p>
            <h2 id="order-title">Tu consulta floral.</h2>
          </div>
          <button
            ref={closeButton}
            className="icon-button"
            onClick={() => dialog.current.close()}
            aria-label="Cerrar pedido"
            autoFocus
          >
            <Icon name="close" />
          </button>
        </div>
        {orderWarning && (
          <p className="notice" role="status">
            {orderWarning}
          </p>
        )}
        {!items.length ? (
          <div className="empty-order">
            <Icon name="flower" size={45} />
            <h3>Tu próximo detalle empieza aquí.</h3>
            <p>Agrega un arreglo de la colección para preparar tu pedido.</p>
            <button
              className="button button-primary"
              onClick={() => {
                dialog.current.close();
                const collection = document.getElementById("coleccion");
                if (collection) collection.scrollIntoView();
                else window.location.href = "/#coleccion";
              }}
            >
              Explorar arreglos
            </button>
          </div>
        ) : (
          <>
            <ul className="order-items">
              {items.map((item) => (
                <li key={item.id}>
                  <Photo image={item.imagen} className="order-photo" alt="" />
                  <div>
                    <strong>{item.nombre}</strong>
                    <small>
                      {item.excluded
                        ? "No disponible · excluido del pedido"
                        : item.consultar_precio === "SI"
                          ? "Precio por cotizar"
                          : money(priceCents(item.precio)) + " por unidad"}
                    </small>
                    <div className="quantity">
                      <button
                        aria-label={"Quitar una unidad de " + item.nombre}
                        onClick={() => {
                          if (item.quantity === 1) closeButton.current.focus();
                          change(item.id, -1);
                        }}
                      >
                        <Icon name="minus" size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        disabled={item.excluded || item.quantity >= 99}
                        aria-label={"Agregar una unidad de " + item.nombre}
                        onClick={() => change(item.id, 1)}
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="subtotal">
              <span>Importe de tu consulta</span>
              <strong>
                {included.length
                  ? hasCustom
                    ? subtotal
                      ? money(subtotal) + " + cotización"
                      : "Por cotizar"
                    : money(subtotal)
                  : "Sin productos disponibles"}
              </strong>
              <p>
                La florería confirma el importe final y el costo de delivery.
              </p>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setPreview(true);
              }}
            >
              <h3 className="form-title">Los detalles de tu regalo</h3>
              <div className="form-row">
                <label>
                  ¿Cómo lo recibirás?
                  <select
                    value={details.modalidad}
                    onChange={(event) =>
                      updateDetail("modalidad", event.target.value)
                    }
                  >
                    <option>Delivery</option>
                    <option>Recojo en tienda</option>
                  </select>
                </label>
                <label>
                  Fecha deseada <span>(opcional)</span>
                  <input
                    type="date"
                    value={details.fecha}
                    min={localToday()}
                    onChange={(event) =>
                      updateDetail("fecha", event.target.value)
                    }
                  />
                </label>
              </div>
              <label>
                Dedicatoria <span>(opcional)</span>
                <textarea
                  rows="2"
                  placeholder="Lo que te gustaría decirle…"
                  maxLength={240}
                  value={details.dedicatoria}
                  onChange={(event) =>
                    updateDetail("dedicatoria", event.target.value)
                  }
                />
              </label>
              <label>
                ¿Algo más que debamos saber? <span>(opcional)</span>
                <textarea
                  rows="2"
                  placeholder="Ocasión, colores o preferencias"
                  maxLength={300}
                  value={details.notas}
                  onChange={(event) =>
                    updateDetail("notas", event.target.value)
                  }
                />
              </label>
              <button
                className="button button-primary full-width"
                disabled={!included.length}
                type="submit"
              >
                <Icon name="chat" size={19} />
                Vista previa del mensaje
              </button>
            </form>
            {preview && (
              <div
                className="message-preview"
                role="region"
                aria-label="Vista previa del mensaje"
              >
                <h3>Así se verá tu mensaje</h3>
                <textarea
                  aria-label="Mensaje preparado"
                  rows="9"
                  readOnly
                  value={message}
                />
                {whatsappUrl ? (
                  <>
                    <a
                      className="button button-primary full-width"
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {demoMode ? "Abrir WhatsApp de prueba" : "Abrir WhatsApp"}
                    </a>
                    {demoMode && (
                      <p>
                        El mensaje se dirige al número de prueba de Bryan.
                        Revísalo y envíalo desde WhatsApp si deseas probarlo. No
                        es un pedido a una florería.
                      </p>
                    )}
                  </>
                ) : (
                  <p>El WhatsApp del negocio todavía no está configurado.</p>
                )}
              </div>
            )}
          </>
        )}
      </dialog>
  </>
}
