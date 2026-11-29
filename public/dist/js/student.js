import { am as restriccion, D as apiGet, G as apiPost, H as seg, f as useParams, r as reactExports, j as jsxRuntimeExports, c as Spinner, N as NotFoundContent, s as dateOnly, K as FECHA_CORTE, L as Link, an as condicionesTexto, S as StatusBadge, g as useNavigate, F as Field, p as plural, y as money, ao as useLocation, R as RequestBadge, d as EmptyState, i as ConfirmDialog, m as Modal, h as useToast, b as useSearchParams, ap as DIAS_PARA_CONVERTIR, a1 as client, a2 as React, a3 as BrowserRouter, a4 as ToastProvider, a5 as Routes, a6 as Route, a7 as Navigate, aq as StudentLayout, ab as Outlet } from "./NotFoundPage.js";
import { v as validarReserva, c as crearReserva, d as listarEquiposReservables, e as calendarioDe, f as diasDelRango, m as misReservas, g as cancelarReserva, h as convertirEnSolicitud, M as MyAccountPage, D as DeliveryReceiptPage } from "./reservationsService.js";
import { g as getDetalle, a as getCursos, C as CatalogPage } from "./CatalogPage.js";
function calcularDias(inicio, fin) {
  if (!inicio || !fin) return 0;
  const a = Date.parse(`${inicio}T00:00:00Z`);
  const b = Date.parse(`${fin}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 864e5);
}
const restriccionDe = () => restriccion();
const crearSolicitud = (datos) => apiPost("/api/v1/solicitudes", datos);
const misSolicitudes = () => apiGet("/api/v1/mis-solicitudes");
const retirarSolicitud = (codigo) => apiPost("/api/v1/mis-solicitudes/" + seg(codigo) + "/retiro");
function EquipmentDetailPage() {
  const { id } = useParams();
  const [e, setE] = reactExports.useState(void 0);
  const [restriccion2, setRestriccion] = reactExports.useState(null);
  reactExports.useEffect(() => {
    let vigente = true;
    setE(void 0);
    Promise.all([getDetalle(id), restriccionDe()]).then(([detalle, r]) => {
      if (!vigente) return;
      setE(detalle);
      setRestriccion(r);
    }).catch(() => {
      if (vigente) setE(null);
    });
    return () => {
      vigente = false;
    };
  }, [id]);
  if (e === void 0) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  if (!e) return /* @__PURE__ */ jsxRuntimeExports.jsx(NotFoundContent, {});
  const libres = e.unidades.filter(
    (u) => u.estado === "disponible"
  ).length;
  const total = e.unidades.length;
  const fechaActual = dateOnly(FECHA_CORTE);
  const liberacion = libres === 0 ? e.proximaLiberacion : null;
  const puedeSolicitar = libres > 0 && !restriccion2;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/student/catalogo", children: "Catálogo" }),
      " / ",
      e.categoria,
      " / ",
      e.nombre
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ficha", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "photo photo-xl", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "fotografía principal 1:1" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ficha-info", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: e.nombre }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          e.marca,
          " · ",
          e.modelo,
          " · ",
          e.categoria
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ficha-description", children: e.descripcion }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "ACCESORIOS INCLUIDOS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chips", children: (e.accesorios || []).map((accesorio) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "chip", children: accesorio }, accesorio)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Condiciones del préstamo" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: condicionesTexto(e.condiciones) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "UNIDADES DE ESTE EQUIPO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "unit-list", children: e.unidades.map((unidad) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: unidad.codigo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: unidad.estado })
        ] }, unidad.codigo)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "card availability", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "DISPONIBILIDAD" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "availability-number", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "strong",
            {
              className: libres > 0 ? "text-success" : "text-danger",
              children: libres
            }
          ),
          " de ",
          total
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted", children: [
          "unidades libres hoy, ",
          fechaActual
        ] }),
        puedeSolicitar ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          Link,
          {
            to: "/student/solicitar/" + e.id,
            className: "btn btn-primary btn-block",
            children: "Solicitar préstamo"
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            className: "btn btn-primary btn-block",
            disabled: true,
            children: "Solicitar préstamo"
          }
        ),
        restriccion2 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/student/cuenta", className: "btn btn-secondary btn-block", children: "Ver mi deuda" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          Link,
          {
            to: "/student/calendario?equipo=" + e.id,
            className: "btn btn-block " + (libres > 0 ? "btn-secondary" : "btn-primary"),
            children: libres > 0 ? "Ver calendario de ocupación" : "Reservar"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "small text-muted", children: [
          "Recojo en ",
          e.almacen || "almacén asignado",
          " · lunes a viernes de 08:00 a 19:00."
        ] }),
        restriccion2 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", role: "alert", children: restriccion2.deuda ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          "Con deuda pendiente: ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "mono", children: restriccion2.deuda }),
          restriccion2.prestamo && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            " por el préstamo ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: restriccion2.prestamo })
          ] }),
          " · ",
          "no puedes solicitar hasta regularizar."
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Cuenta bloqueada" }),
          " · no puedes solicitar hasta regularizar."
        ] }) }),
        libres === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-warning", children: [
          "Sin unidades libres: ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "mono", children: [
            "0 de ",
            total
          ] }),
          liberacion ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            " · la próxima se libera el ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: dateOnly(liberacion) }),
            "."
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: " · sin fecha estimada de liberación." }),
          " ",
          "Puedes reservarlo en el calendario."
        ] })
      ] })
    ] })
  ] });
}
function RequestFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [e, setE] = reactExports.useState(void 0);
  const [cursos, setCursos] = reactExports.useState([]);
  const [restriccion2, setRestriccion] = reactExports.useState(null);
  reactExports.useEffect(() => {
    let vigente = true;
    Promise.all([getDetalle(id), getCursos(), restriccionDe()]).then(([detalle, lista, r]) => {
      if (!vigente) return;
      setE(detalle);
      setCursos(lista);
      setRestriccion(r);
    }).catch(() => {
      if (vigente) setE(null);
    });
    return () => {
      vigente = false;
    };
  }, [id]);
  const hoy = () => FECHA_CORTE;
  const [fechaInicio, setFechaInicio] = reactExports.useState(hoy);
  const [fechaFin, setFechaFin] = reactExports.useState("");
  const [curso, setCurso] = reactExports.useState("");
  const [motivo, setMotivo] = reactExports.useState("");
  const [acepta, setAcepta] = reactExports.useState(false);
  const [error, setError] = reactExports.useState("");
  const [enviando, setEnviando] = reactExports.useState(false);
  if (e === void 0) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  if (!e) return /* @__PURE__ */ jsxRuntimeExports.jsx(NotFoundContent, {});
  const c = e.condiciones;
  const sumarDias = (iso, n) => {
    const [y, m, d] = iso.split("-").map(Number);
    const f = new Date(y, m - 1, d + n);
    return f.getFullYear() + "-" + String(f.getMonth() + 1).padStart(2, "0") + "-" + String(f.getDate()).padStart(2, "0");
  };
  const libres = e.unidades.filter(
    (u) => u.estado === "disponible"
  ).length;
  const dias = calcularDias(fechaInicio, fechaFin);
  const duracionExcedida = dias > c.duracionMaxima;
  const rangoInvalido = fechaInicio && fechaFin && dias <= 0;
  const hoyTexto = hoy();
  async function enviar(ev) {
    ev.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await crearSolicitud({
        equipoId: e.id,
        fechaInicio,
        fechaFin,
        curso,
        motivo,
        aceptaCondiciones: acepta
      });
      navigate("/student/solicitudes", {
        state: {
          mensaje: "Solicitud enviada correctamente."
        }
      });
    } catch (err) {
      setError(err.message || "No se pudo enviar la solicitud.");
    } finally {
      setEnviando(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/student/catalogo", children: "Catálogo" }),
      " / ",
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/student/equipos/" + e.id, children: e.nombre }),
      " / Solicitar préstamo"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Solicitar préstamo" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-aside", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "card", onSubmit: enviar, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "FECHAS DEL PRÉSTAMO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-grid", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "FECHA DE INICIO", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "date",
              value: fechaInicio,
              min: hoyTexto,
              required: true,
              onChange: (ev) => {
                setFechaInicio(ev.target.value);
                setError("");
              }
            }
          ) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "FECHA DE DEVOLUCIÓN", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "date",
              value: fechaFin,
              min: fechaInicio || hoyTexto,
              required: true,
              onChange: (ev) => {
                setFechaFin(ev.target.value);
                setError("");
              }
            }
          ) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "inline-note", children: [
          "Duración:",
          " ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "mono", children: [
            dias,
            " de ",
            c.duracionMaxima,
            " días"
          ] }),
          " · ",
          "La duración máxima de este equipo es de",
          " ",
          plural(
            c.duracionMaxima,
            "día calendario",
            "días calendario"
          ),
          "."
        ] }),
        rangoInvalido && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", children: "La fecha de devolución debe ser posterior a la fecha de inicio." }),
        duracionExcedida && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-danger", children: [
          "Duración excedida: solicitaste ",
          dias,
          " días y el máximo es ",
          c.duracionMaxima,
          ".",
          fechaInicio && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            " Ajusta la devolución al ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "mono", children: dateOnly(sumarDias(fechaInicio, c.duracionMaxima)) }),
            " o antes."
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "JUSTIFICACIÓN" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "CURSO ASOCIADO", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            value: curso,
            onChange: (ev) => setCurso(ev.target.value),
            required: true,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Selecciona un curso" }),
              cursos.map((item) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: item, children: item }, item))
            ]
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Field,
          {
            label: "MOTIVO DE LA SOLICITUD",
            help: "Mínimo 20 caracteres. El encargado lo verá al evaluar tu solicitud.",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "textarea",
              {
                rows: "4",
                value: motivo,
                minLength: 20,
                required: true,
                placeholder: "Explica para qué práctica o proyecto necesitas el equipo.",
                onChange: (ev) => setMotivo(ev.target.value)
              }
            )
          }
        ),
        motivo.length > 0 && motivo.trim().length < 20 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-danger", children: [
          "Faltan ",
          20 - motivo.trim().length,
          " caracteres."
        ] }),
        c.requiereAutorizacion && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "inline-note", children: "Este equipo requiere la autorización del docente del curso asociado." }),
        restriccion2 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-danger", role: "alert", children: [
          restriccion2.deuda ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            "Con deuda pendiente: ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "mono", children: restriccion2.deuda }),
            restriccion2.prestamo && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              " por el préstamo ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: restriccion2.prestamo })
            ] }),
            " · ",
            "no puedes solicitar hasta regularizar. "
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Cuenta bloqueada" }),
            " · no puedes solicitar hasta regularizar. "
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/student/cuenta", children: "Ver mi deuda" })
        ] }),
        error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", role: "alert", children: error }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-actions", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Link,
            {
              to: "/student/equipos/" + e.id,
              className: "btn btn-secondary",
              children: "Cancelar"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              className: "btn btn-primary",
              disabled: enviando || !!restriccion2,
              children: enviando ? "Enviando..." : "Enviar solicitud"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "summary-box", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: e.nombre }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted", children: [
          e.marca,
          " · ",
          libres,
          " de ",
          e.unidades.length,
          " ",
          "unidades libres"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "CONDICIONES QUE ACEPTAS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
          fechaFin ? `Devolución el ${fechaFin.split("-").reverse().join("/")} antes de las 19:00` : "Selecciona tu fecha de devolución",
          " ",
          "en el ",
          e.almacen,
          ".",
          " ",
          "Verificación de accesorios en la entrega y el retorno.",
          " ",
          "Penalidad de ",
          money(c.penalidadDia),
          " ",
          "por día de retraso.",
          " ",
          c.admiteRenovacion ? "Admite renovación." : "Sin renovación."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "check-row", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "checkbox",
              checked: acepta,
              onChange: (ev) => setAcepta(ev.target.checked)
            }
          ),
          "Acepto las condiciones del préstamo."
        ] })
      ] })
    ] })
  ] });
}
function MyRequestsPage() {
  var _a;
  const location = useLocation();
  const [solicitudes, setSolicitudes] = reactExports.useState(null);
  reactExports.useEffect(() => {
    misSolicitudes().then(setSolicitudes).catch((err) => {
      setSolicitudes([]);
      setError(err.message);
    });
  }, []);
  const [filtroEstado, setFiltroEstado] = reactExports.useState("");
  const [aRetirar, setARetirar] = reactExports.useState(null);
  const [verDetalle, setVerDetalle] = reactExports.useState(null);
  const [mensaje, setMensaje] = reactExports.useState(
    ((_a = location.state) == null ? void 0 : _a.mensaje) || ""
  );
  const [error, setError] = reactExports.useState("");
  const nombreEquipo = (s) => s.equipo || "Equipo no encontrado";
  const formatearFecha = (fecha) => {
    if (!fecha) return "—";
    const soloFecha = String(fecha).slice(0, 10);
    const partes = soloFecha.split("-");
    if (partes.length !== 3) return fecha;
    return partes.reverse().join("/");
  };
  const fechasSolicitud = (s) => {
    if (s.fechaInicio && s.fechaFin) {
      return formatearFecha(s.fechaInicio) + " → " + formatearFecha(s.fechaFin);
    }
    return s.fechas || "—";
  };
  const codigoUnidad = (s) => s.unidad || null;
  if (solicitudes === null) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted", children: "Cargando tus solicitudes…" }) });
  }
  const contar = (estado) => solicitudes.filter((s) => s.estado === estado).length;
  const pendientes = contar("enviada");
  const aprobadas = contar("aprobada");
  const enCurso = contar("entregada");
  const historial = contar("devuelta") + contar("rechazada") + contar("retirada");
  const solicitudesFiltradas = solicitudes.filter(
    (s) => filtroEstado === "" || s.estado === filtroEstado
  );
  async function retirar() {
    if (!aRetirar) return;
    setError("");
    setMensaje("");
    try {
      const actualizada = await retirarSolicitud(aRetirar.codigo);
      setSolicitudes((actuales) => actuales.map(
        (s) => s.codigo === actualizada.codigo ? { ...s, ...actualizada } : s
      ));
      setMensaje("Solicitud retirada correctamente.");
      setARetirar(null);
    } catch (err) {
      setError(
        err.message || "No se pudo retirar la solicitud."
      );
      setARetirar(null);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Mis solicitudes" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          pendientes,
          " pendientes ·",
          " ",
          aprobadas,
          " aprobadas ·",
          " ",
          enCurso,
          " en curso ·",
          " ",
          historial,
          " en el historial"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Link,
        {
          to: "/student/catalogo",
          className: "btn btn-primary",
          children: "Nueva solicitud"
        }
      )
    ] }),
    mensaje && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-success", role: "status", children: mensaje }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", role: "alert", children: error }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "toolbar", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-select", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Estado:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "select",
          {
            value: filtroEstado,
            onChange: (e) => setFiltroEstado(e.target.value),
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "todos" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "enviada", children: "enviadas" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "aprobada", children: "aprobadas" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "entregada", children: "entregadas" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "devuelta", children: "devueltas" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "rechazada", children: "rechazadas" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "retirada", children: "retiradas" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "toolbar-select mono", children: [
        solicitudesFiltradas.length,
        " solicitudes encontradas"
      ] })
    ] }),
    solicitudesFiltradas.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card card-flush", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "EQUIPO Y CURSO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "FECHAS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "UNIDAD ASIGNADA" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ESTADO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ACCIÓN" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: solicitudesFiltradas.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "strong", children: nombreEquipo(s) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cell-sub", children: s.curso || "Sin curso" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: fechasSolicitud(s) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: codigoUnidad(s) ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: codigoUnidad(s) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted", children: "Pendiente de asignar" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(RequestBadge, { estado: s.estado }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "actions", children: [
          s.estado === "enviada" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              className: "btn-link danger",
              onClick: () => setARetirar(s),
              children: "Retirar solicitud"
            }
          ),
          s.estado === "entregada" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            Link,
            {
              to: "/student/prestamos/" + s.codigo + "/constancia",
              children: "Ver constancia"
            }
          ),
          s.estado !== "enviada" && s.estado !== "entregada" && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              className: "btn-link",
              onClick: () => setVerDetalle(s),
              children: s.estado === "rechazada" ? "Ver motivo" : "Ver detalle"
            }
          )
        ] })
      ] }, s.id)) })
    ] }) }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        title: filtroEstado ? "No hay solicitudes con este estado" : "Aún no tienes solicitudes",
        text: filtroEstado ? "Selecciona otro estado para consultar tus solicitudes." : "Busca un equipo en el catálogo y solicita tu primer préstamo.",
        action: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Link,
          {
            to: "/student/catalogo",
            className: "btn btn-primary",
            children: "Ir al catálogo"
          }
        )
      }
    ) }),
    aRetirar && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfirmDialog,
      {
        title: "Retirar solicitud",
        message: "¿Seguro que deseas retirar la solicitud de «" + nombreEquipo(aRetirar) + "»?",
        confirmLabel: "Retirar solicitud",
        onConfirm: retirar,
        onCancel: () => setARetirar(null)
      }
    ),
    verDetalle && /* @__PURE__ */ jsxRuntimeExports.jsx(
      Modal,
      {
        title: nombreEquipo(verDetalle),
        onClose: () => setVerDetalle(null),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("dl", { className: "details", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Código" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mono", children: verDetalle.codigo || verDetalle.id }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Curso" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: verDetalle.curso || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Fechas" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mono", children: fechasSolicitud(verDetalle) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Unidad" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "mono", children: codigoUnidad(verDetalle) || "—" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Estado" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(RequestBadge, { estado: verDetalle.estado }) }),
          (verDetalle.motivoRechazo || verDetalle.motivo) && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: verDetalle.estado === "rechazada" ? "Motivo del rechazo" : "Motivo de la solicitud" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: verDetalle.motivoRechazo || verDetalle.motivo })
          ] })
        ] })
      }
    )
  ] });
}
const SIN_VALIDAR = { errores: {}, solape: null, dias: 0, libres: 0, ok: false };
function ReservationModal({ equipo, desde: desdeInicial, hasta: hastaInicial, onClose, onDone }) {
  const toast = useToast();
  const [cursos, setCursos] = reactExports.useState([]);
  const [desde, setDesde] = reactExports.useState(desdeInicial);
  const [hasta, setHasta] = reactExports.useState(hastaInicial);
  const [curso, setCurso] = reactExports.useState("");
  const [motivo, setMotivo] = reactExports.useState("");
  const [errorMotivo, setErrorMotivo] = reactExports.useState("");
  const [errorServicio, setErrorServicio] = reactExports.useState("");
  const [v, setV] = reactExports.useState(SIN_VALIDAR);
  const [enviando, setEnviando] = reactExports.useState(false);
  reactExports.useEffect(() => {
    getCursos().then((lista) => {
      setCursos(lista);
      setCurso(lista[0] || "");
    }).catch(() => {
    });
  }, []);
  reactExports.useEffect(() => {
    let vigente = true;
    validarReserva({ equipoId: equipo.id, desde, hasta }).then((r) => {
      if (vigente) setV(r);
    }).catch((e) => {
      if (vigente) setV({ ...SIN_VALIDAR, errores: { general: e.message } });
    });
    return () => {
      vigente = false;
    };
  }, [equipo.id, desde, hasta]);
  const sinLibres = v.ok && v.libres === 0;
  async function confirmar() {
    setErrorServicio("");
    if (motivo.trim().length < 10) {
      setErrorMotivo("Escribe al menos 10 caracteres.");
      return;
    }
    setErrorMotivo("");
    setEnviando(true);
    try {
      const res = await crearReserva({ equipoId: equipo.id, desde, hasta, motivo, curso });
      const rango = dateOnly(desde).slice(0, 5) + " al " + dateOnly(hasta);
      toast.success(res.enEspera ? "Sin unidades libres del " + rango + ": quedaste en lista de espera (" + res.puesto + "). La verás en «Mis reservas»." : "Reserva confirmada del " + rango + ". La verás en «Mis reservas».");
      onDone(res);
    } catch (e) {
      setErrorServicio(e.message || "No se pudo registrar la reserva.");
      setEnviando(false);
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Modal,
    {
      title: "Reservar equipo",
      onClose,
      footer: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", onClick: onClose, children: "Cancelar" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-primary", onClick: confirmar, disabled: !v.ok || enviando, children: enviando ? "Reservando…" : "Reservar" })
      ] }),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "modal-text", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: equipo.nombre }),
          " · rango marcado en el calendario"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-grid", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "DESDE", error: v.errores.desde, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "date", value: desde, onChange: (e) => setDesde(e.target.value) }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "HASTA", error: v.errores.hasta, children: /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "date", value: hasta, min: desde, onChange: (e) => setHasta(e.target.value) }) })
        ] }),
        v.ok && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "inline-note", style: { color: "var(--success)" }, children: [
          v.dias,
          " ",
          v.dias === 1 ? "día" : "días",
          " · sin solapamiento con tus otras reservas."
        ] }),
        v.solape && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", children: v.solape }),
        v.errores.general && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", children: v.errores.general }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "CURSO ASOCIADO", children: /* @__PURE__ */ jsxRuntimeExports.jsx("select", { value: curso, onChange: (e) => setCurso(e.target.value), children: cursos.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c, children: c }, c)) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "MOTIVO", error: errorMotivo, children: /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { rows: 3, maxLength: 300, value: motivo, onChange: (e) => setMotivo(e.target.value), placeholder: "Ej.: Mediciones del proyecto final del laboratorio de señales." }) }),
        sinLibres ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-warning", children: "Todas las unidades están comprometidas en este rango: tu reserva pasará a lista de espera con el orden de tu registro." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-warning", children: "Si al llegar la fecha no hay unidades libres, tu reserva pasará a lista de espera con el orden de tu registro." }),
        errorServicio && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "alert alert-danger", children: errorServicio })
      ]
    }
  );
}
const DOW = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Setiembre", "Octubre", "Noviembre", "Diciembre"];
function CalendarPage() {
  const [params] = useSearchParams();
  const pedido = params.get("equipo");
  const [equipos, setEquipos] = reactExports.useState(null);
  const [equipoId, setEquipoId] = reactExports.useState("");
  const [anio, setAnio] = reactExports.useState(Number(FECHA_CORTE.slice(0, 4)));
  const [mes, setMes] = reactExports.useState(Number(FECHA_CORTE.slice(5, 7)));
  const [cal, setCal] = reactExports.useState(null);
  const [error, setError] = reactExports.useState("");
  const [sel, setSel] = reactExports.useState(null);
  const [libres, setLibres] = reactExports.useState(null);
  const [reservar, setReservar] = reactExports.useState(false);
  const [tick, setTick] = reactExports.useState(0);
  reactExports.useEffect(() => {
    listarEquiposReservables().then((lista) => {
      var _a, _b, _c;
      setEquipos(lista);
      setEquipoId(((_a = lista.find((e) => e.id === pedido)) == null ? void 0 : _a.id) || ((_b = lista.find((e) => e.id === "e1")) == null ? void 0 : _b.id) || ((_c = lista[0]) == null ? void 0 : _c.id) || "");
    }).catch((err) => {
      setEquipos([]);
      setError(err.message);
    });
  }, [pedido]);
  reactExports.useEffect(() => {
    if (!equipoId) return;
    let vigente = true;
    calendarioDe(equipoId, anio, mes).then((c) => {
      if (vigente) setCal(c);
    }).catch((err) => {
      if (vigente) setError(err.message);
    });
    return () => {
      vigente = false;
    };
  }, [equipoId, anio, mes, tick]);
  reactExports.useEffect(() => {
    setLibres(null);
    if (!sel || sel.abierto || !equipoId) return;
    let vigente = true;
    validarReserva({ equipoId, desde: sel.desde, hasta: sel.hasta }).then((v) => {
      if (vigente && v.ok) setLibres(v.libres);
    }).catch(() => {
    });
    return () => {
      vigente = false;
    };
  }, [sel, equipoId]);
  if (equipos === null) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  const equipo = equipos.find((e) => e.id === equipoId);
  function cambiarMes(delta) {
    const d = new Date(anio, mes - 1 + delta, 1);
    setAnio(d.getFullYear());
    setMes(d.getMonth() + 1);
  }
  function cambiarEquipo(id) {
    setEquipoId(id);
    setSel(null);
  }
  function clicDia(c) {
    if (c.out || !c.seleccionable) return;
    if (!sel || !sel.abierto) setSel({ desde: c.fecha, hasta: c.fecha, abierto: true });
    else setSel({ desde: c.fecha < sel.desde ? c.fecha : sel.desde, hasta: c.fecha < sel.desde ? sel.desde : c.fecha, abierto: false });
  }
  const celdas = ((cal == null ? void 0 : cal.celdas) || []).map((c) => !c.out && sel && c.fecha >= sel.desde && c.fecha <= sel.hasta ? { ...c, tipo: "selected", texto: "selección" } : c);
  const empiezaHoy = sel && sel.desde === FECHA_CORTE;
  const futuro = sel && sel.desde > FECHA_CORTE;
  const comprometidas = (cal == null ? void 0 : cal.comprometidas) || [];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Calendario de ocupación" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          equipo == null ? void 0 : equipo.nombre,
          " · ",
          cal ? cal.total : "—",
          " unidades"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-select", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Equipo:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("select", { value: equipoId, onChange: (e) => cambiarEquipo(e.target.value), children: equipos.map((e) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: e.id, children: e.nombre }, e.id)) })
      ] })
    ] }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "alert alert-danger", role: "alert", children: [
      "No pudimos cargar el calendario. ",
      error
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "calendar-layout", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page-header", style: { marginBottom: 12 }, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "calendar-nav", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", "aria-label": "Mes anterior", onClick: () => cambiarMes(-1), children: "‹" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
            MESES[mes - 1],
            " ",
            anio
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary", "aria-label": "Mes siguiente", onClick: () => cambiarMes(1), children: "›" })
        ] }) }),
        !cal ? /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "calendar", children: [
          DOW.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "calendar-dow", children: d }, d)),
          celdas.map((d, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              role: d.seleccionable ? "button" : void 0,
              tabIndex: d.seleccionable ? 0 : void 0,
              className: "calendar-day " + (d.out ? "out " : d.tipo + " ") + (d.hoy ? "today" : ""),
              style: d.out || !d.seleccionable ? { cursor: "default" } : void 0,
              onClick: () => clicDia(d),
              onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && clicDia(d),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "num", children: d.num }),
                !d.out && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  d.hoy && d.tipo !== "selected" ? "hoy · " : "",
                  d.texto
                ] })
              ]
            },
            i
          ))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "calendar-legend", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "legend-dot", style: { background: "#F1F8F4" } }),
            "Con unidades libres"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "legend-dot", style: { background: "#EEF3F9" } }),
            "Con unidades prestadas"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "legend-dot", style: { background: "#FBF1D6" } }),
            "Reservadas o sin disponibilidad"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("i", { className: "legend-dot", style: { background: "var(--primary-soft)", borderColor: "var(--primary)" } }),
            "Rango seleccionado"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "RANGO SELECCIONADO" }),
          sel ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mono strong", style: { fontSize: 18, margin: "4px 0" }, children: [
              dateOnly(sel.desde).slice(0, 5),
              " → ",
              dateOnly(sel.hasta)
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted small", children: sel.abierto ? "Marca el día final del rango." : diasDelRango(sel.desde, sel.hasta) + " días" + (libres === null ? "" : " · " + (libres === 0 ? "sin unidades libres en el rango: pasarías a lista de espera" : libres + " unidades libres en todo el rango")) })
          ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted small", children: "Haz clic en un día para marcar el inicio y en otro para el fin." }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              className: "btn btn-primary btn-block",
              disabled: !futuro,
              onClick: () => setReservar(true),
              children: "Reservar este rango"
            }
          ),
          sel && !futuro && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "inline-note", children: "La reserva debe empezar desde mañana. Para hoy usa un préstamo directo." }),
          empiezaHoy ? /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/student/solicitar/" + equipoId, className: "btn btn-secondary btn-block", children: "Solicitar préstamo directo" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-secondary btn-block", disabled: true, children: "Solicitar préstamo directo" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "UNIDADES COMPROMETIDAS HOY" }),
          comprometidas.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted small", children: "Todas las unidades están disponibles hoy." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "unit-list", children: comprometidas.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mono", children: u.codigo }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: u.estado })
          ] }, u.codigo)) })
        ] })
      ] })
    ] }),
    reservar && sel && equipo && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ReservationModal,
      {
        equipo,
        desde: sel.desde,
        hasta: sel.hasta,
        onClose: () => setReservar(false),
        onDone: () => {
          setReservar(false);
          setSel(null);
          setTick((t) => t + 1);
        }
      }
    )
  ] });
}
const FILTROS = [
  ["", "todas"],
  ["confirmada", "confirmadas"],
  ["en_espera", "en espera"],
  ["cumplida", "cumplidas"],
  ["cancelada", "canceladas"]
];
function MyReservationsPage() {
  const toast = useToast();
  const [estado, setEstado] = reactExports.useState("");
  const [aCancelar, setACancelar] = reactExports.useState(null);
  const [todas, setTodas] = reactExports.useState(null);
  const cargar = reactExports.useCallback(() => misReservas().then(setTodas).catch((e) => {
    setTodas([]);
    toast.error(e.message);
  }), [toast]);
  reactExports.useEffect(() => {
    cargar();
  }, [cargar]);
  if (todas === null) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  const visibles = todas.filter((r) => !estado || r.estado === estado);
  const activas = todas.filter((r) => r.estado === "confirmada").length;
  const enEspera = todas.filter((r) => r.estado === "en_espera").length;
  async function cancelar() {
    try {
      await cancelarReserva(aCancelar.id);
      toast.success("Reserva cancelada: " + aCancelar.equipo + ", " + aCancelar.rango + ".");
    } catch (e) {
      toast.error(e.message || "No se pudo cancelar la reserva.");
    }
    setACancelar(null);
    cargar();
  }
  async function convertir(r) {
    try {
      const s = await convertirEnSolicitud(r.id);
      toast.success("Solicitud " + s.codigo + " enviada al encargado. La verás en «Mis solicitudes».");
    } catch (e) {
      toast.error(e.message || "No se pudo convertir la reserva.");
    }
    cargar();
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Mis reservas" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          activas,
          " ",
          activas === 1 ? "reserva activa" : "reservas activas",
          " · ",
          enEspera,
          " en lista de espera"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/student/calendario", className: "btn btn-primary", children: "Nueva reserva" })
    ] }),
    todas.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      EmptyState,
      {
        icon: "▤",
        title: "No tienes reservas",
        text: "Revisa el calendario de ocupación de un equipo y reserva con anticipación.",
        action: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/student/calendario", className: "btn btn-primary", children: "Ver calendario" })
      }
    ) }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "toolbar", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "toolbar-select", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Estado:" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("select", { value: estado, onChange: (e) => setEstado(e.target.value), children: FILTROS.map(([valor, label]) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: valor, children: label }, valor)) })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card card-flush", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "table-wrap", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "EQUIPO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "RANGO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ESTADO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "LISTA DE ESPERA" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ACCIÓN" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("tbody", { children: [
          visibles.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("tr", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("td", { colSpan: 5, className: "text-muted", children: "No tienes reservas con ese estado." }) }),
          visibles.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { style: r.estado === "en_espera" ? { background: "#FBF5E6" } : void 0, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "strong", children: r.equipo }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "mono", children: r.rango }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(RequestBadge, { estado: r.estado }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: r.espera || /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted", children: "—" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "actions", children: [
              r.puedeConvertir && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link", onClick: () => convertir(r), style: { marginRight: 12 }, children: "Convertir en solicitud" }),
              r.estado === "cumplida" && /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/student/solicitudes", children: "Ver detalle" }),
              (r.estado === "confirmada" || r.estado === "en_espera") && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn-link danger", onClick: () => setACancelar(r), children: "Cancelar reserva" }),
              r.estado === "cancelada" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted", children: "—" })
            ] })
          ] }, r.id))
        ] })
      ] }) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "inline-note", children: [
        "Una reserva confirmada se puede convertir en solicitud de préstamo desde ",
        DIAS_PARA_CONVERTIR,
        " días antes de su inicio."
      ] })
    ] }),
    aCancelar && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfirmDialog,
      {
        title: "¿Cancelar la reserva del " + aCancelar.rango.replace(" → ", " al ") + "?",
        message: aCancelar.estado === "en_espera" ? "Perderás tu lugar en la lista de espera de «" + aCancelar.equipo + "» (" + aCancelar.espera + ") y los demás avanzarán un puesto." : "El equipo «" + aCancelar.equipo + "» quedará libre para otros estudiantes.",
        confirmLabel: "Cancelar reserva",
        onConfirm: cancelar,
        onCancel: () => setACancelar(null)
      }
    )
  ] });
}
function Shell() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(StudentLayout, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Outlet, {}) });
}
function App() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Routes, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Route, { element: /* @__PURE__ */ jsxRuntimeExports.jsx(Shell, {}), children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "/student",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Navigate,
          {
            to: "/student/catalogo",
            replace: true
          }
        )
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "/student/cuenta",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(MyAccountPage, {})
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/student/catalogo", element: /* @__PURE__ */ jsxRuntimeExports.jsx(CatalogPage, { base: "/student" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/student/equipos/:id", element: /* @__PURE__ */ jsxRuntimeExports.jsx(EquipmentDetailPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/student/solicitar/:id", element: /* @__PURE__ */ jsxRuntimeExports.jsx(RequestFormPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/student/solicitudes", element: /* @__PURE__ */ jsxRuntimeExports.jsx(MyRequestsPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "/student/prestamos/:codigo/constancia",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(DeliveryReceiptPage, { volver: "/student/solicitudes", volverLabel: "Mis solicitudes", soloPropias: true })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/student/calendario", element: /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/student/reservas", element: /* @__PURE__ */ jsxRuntimeExports.jsx(MyReservationsPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      Route,
      {
        path: "*",
        element: /* @__PURE__ */ jsxRuntimeExports.jsx(NotFoundContent, {})
      }
    )
  ] }) });
}
const container = document.getElementById("root");
if (container) {
  client.createRoot(container).render(
    /* @__PURE__ */ jsxRuntimeExports.jsx(React.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(BrowserRouter, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(ToastProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(App, {}) }) }) })
  );
}
