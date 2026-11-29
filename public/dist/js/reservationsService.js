import { a as useAuth, j as jsxRuntimeExports, d as EmptyState, h as useToast, r as reactExports, A as Alert, y as money, p as plural, F as Field, _ as CARRERAS, ac as CICLOS, ad as PASSWORD_RULE, S as StatusBadge, f as useParams, ar as constanciaDe, c as Spinner, L as Link, D as apiGet, G as apiPost, H as seg } from "./NotFoundPage.js";
const EMPTY_PASSWORD = {
  actual: "",
  nueva: "",
  confirmar: ""
};
function perfilInicial(user) {
  if (user.rol === "encargado") {
    return {
      nombres: user.nombres,
      apellidos: user.apellidos,
      anexo: user.anexo || ""
    };
  }
  return {
    nombres: user.nombres,
    apellidos: user.apellidos,
    carrera: user.carrera,
    ciclo: String(user.ciclo),
    celular: user.celular || ""
  };
}
function MyAccountPage() {
  const { user, homePath } = useAuth();
  if (!user) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Mi cuenta" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        EmptyState,
        {
          title: "No hay una sesión activa",
          text: "Inicia sesión para ver los datos de tu cuenta.",
          action: /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/login", className: "btn btn-primary", children: "Iniciar sesión" })
        }
      ) })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(AccountForm, { user, homePath });
}
function AccountForm({ user, homePath }) {
  const esEncargado = user.rol === "encargado";
  const toast = useToast();
  const { updateProfile, changePassword } = useAuth();
  const [profile, setProfile] = reactExports.useState(() => perfilInicial(user));
  const [pwd, setPwd] = reactExports.useState(EMPTY_PASSWORD);
  const [errores, setErrores] = reactExports.useState({});
  const [guardando, setGuardando] = reactExports.useState("");
  function onProfileChange(e) {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  }
  function descartar() {
    setProfile(perfilInicial(user));
  }
  async function guardarPerfil(e) {
    e.preventDefault();
    setGuardando("perfil");
    setErrores({});
    try {
      const actualizado = await updateProfile(profile);
      setProfile(perfilInicial(actualizado));
      toast.success("Datos actualizados correctamente.");
    } catch (err) {
      setErrores(err.fields || {});
      toast.error(err.message);
    } finally {
      setGuardando("");
    }
  }
  function onPwdChange(e) {
    setPwd({
      ...pwd,
      [e.target.name]: e.target.value
    });
  }
  async function actualizarContrasena(e) {
    e.preventDefault();
    if (pwd.actual === "" || pwd.nueva === "" || pwd.confirmar === "") {
      toast.error(
        "Completa todos los campos de contraseña."
      );
      return;
    }
    if (pwd.nueva !== pwd.confirmar) {
      toast.error(
        "Las contraseñas no coinciden."
      );
      return;
    }
    setGuardando("password");
    setErrores({});
    try {
      await changePassword(pwd.actual, pwd.nueva, pwd.confirmar);
      setPwd(EMPTY_PASSWORD);
      toast.success("Contraseña actualizada correctamente.");
    } catch (err) {
      setErrores(err.fields || {});
      toast.error(err.message);
    } finally {
      setGuardando("");
    }
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: homePath, children: "Inicio" }),
      " / Mi cuenta"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Mi cuenta" }),
    !esEncargado && user.deuda > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Alert, { type: "warning", children: [
      "Tienes una penalidad pendiente de",
      " ",
      money(user.deuda),
      user.diasRetraso ? " por " + plural(
        user.diasRetraso,
        "día",
        "días"
      ) + " de retraso" : "",
      user.prestamoDeuda ? " en " + user.prestamoDeuda : "",
      ". Regularízala en Tesorería para volver a solicitar equipos."
    ] }),
    !esEncargado && user.estado === "bloqueado" && /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { type: "danger", children: "Tu cuenta está bloqueada. Puedes ver tu historial, pero no solicitar ni reservar equipos hasta regularizar." }),
    esEncargado && user.estado === "pendiente" && /* @__PURE__ */ jsxRuntimeExports.jsx(Alert, { type: "warning", children: "Tu cuenta está pendiente de aprobación del jefe de laboratorio. Hasta entonces no podrás aprobar solicitudes ni registrar entregas." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "account-layout", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "form",
        {
          className: "card",
          onSubmit: guardarPerfil,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Datos personales" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-grid", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "NOMBRES", error: errores.nombres, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  name: "nombres",
                  value: profile.nombres,
                  onChange: onProfileChange
                }
              ) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "APELLIDOS", error: errores.apellidos, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  name: "apellidos",
                  value: profile.apellidos,
                  onChange: onProfileChange
                }
              ) }),
              esEncargado ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Field,
                  {
                    label: "ALMACÉN ASIGNADO",
                    help: "Lo cambia el jefe de laboratorio.",
                    children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "input",
                      {
                        value: user.almacen || "",
                        disabled: true
                      }
                    )
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "ANEXO TELEFÓNICO", error: errores.anexo, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    name: "anexo",
                    inputMode: "numeric",
                    maxLength: "4",
                    placeholder: "3120",
                    value: profile.anexo,
                    onChange: onProfileChange
                  }
                ) })
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "CARRERA", error: errores.carrera, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "select",
                  {
                    name: "carrera",
                    value: profile.carrera,
                    onChange: onProfileChange,
                    children: CARRERAS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "option",
                      {
                        value: c,
                        children: c
                      },
                      c
                    ))
                  }
                ) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "CICLO", error: errores.ciclo, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "select",
                  {
                    name: "ciclo",
                    value: profile.ciclo,
                    onChange: onProfileChange,
                    children: CICLOS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "option",
                      {
                        value: String(c),
                        children: [
                          c,
                          ".º"
                        ]
                      },
                      c
                    ))
                  }
                ) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Field,
                {
                  label: "CORREO INSTITUCIONAL",
                  help: "No editable.",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "email",
                      value: user.correo,
                      disabled: true
                    }
                  )
                }
              ),
              !esEncargado && /* @__PURE__ */ jsxRuntimeExports.jsx(
                Field,
                {
                  label: "CELULAR",
                  error: errores.celular,
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      name: "celular",
                      inputMode: "numeric",
                      maxLength: "9",
                      placeholder: "987654321",
                      value: profile.celular,
                      onChange: onProfileChange
                    }
                  )
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-actions", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  className: "btn btn-secondary",
                  onClick: descartar,
                  children: "Descartar"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  className: "btn btn-primary",
                  disabled: guardando !== "",
                  children: guardando === "perfil" ? "Guardando…" : "Guardar cambios"
                }
              )
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "account-side", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "form",
          {
            className: "card",
            onSubmit: actualizarContrasena,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Cambiar contraseña" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "CONTRASEÑA ACTUAL", error: errores.actual, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  name: "actual",
                  type: "password",
                  placeholder: "••••••••",
                  value: pwd.actual,
                  onChange: onPwdChange
                }
              ) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "form-grid", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "NUEVA", error: errores.nueva, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    name: "nueva",
                    type: "password",
                    placeholder: "••••••••",
                    value: pwd.nueva,
                    onChange: onPwdChange
                  }
                ) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Field, { label: "CONFIRMAR", error: errores.confirmar, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    name: "confirmar",
                    type: "password",
                    placeholder: "••••••••",
                    value: pwd.confirmar,
                    onChange: onPwdChange
                  }
                ) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("small", { className: "field-help", children: PASSWORD_RULE }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  className: "btn btn-outline btn-block",
                  disabled: guardando !== "",
                  children: guardando === "password" ? "Actualizando…" : "Actualizar contraseña"
                }
              )
            ]
          }
        ),
        esEncargado ? (
          /* ESTADO DE LA CUENTA DEL ENCARGADO */
          /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Estado de la cuenta" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("dl", { className: "details", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Rol" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: "Encargado de almacén" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Almacén" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: user.almacen }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: "Estado" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { estado: user.estado }) })
            ] })
          ] })
        ) : (
          /* RESUMEN DE PRÉSTAMOS DEL ESTUDIANTE */
          /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "card", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "card-title", children: "Resumen de préstamos" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "stats", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "stat", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: user.prestamos || 0 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "préstamos" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "stat stat-danger", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: user.retrasos || 0 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "retrasos" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "stat stat-warning", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: money(user.deuda) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "deuda" })
              ] })
            ] })
          ] })
        )
      ] })
    ] })
  ] });
}
function DeliveryReceiptPage({ volver = "/manager/prestamos", volverLabel = "Préstamos vigentes" }) {
  const { codigo } = useParams();
  const [c, setC] = reactExports.useState(void 0);
  reactExports.useEffect(() => {
    constanciaDe(codigo).then(setC).catch(() => setC(null));
  }, [codigo]);
  if (c === void 0) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  if (!c) {
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page receipt", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Constancia de entrega" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        EmptyState,
        {
          title: "No encontramos esta constancia",
          text: "No hay una constancia disponible para el código " + codigo + ".",
          action: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: volver, className: "btn btn-primary", children: [
            "Volver a ",
            volverLabel.toLowerCase()
          ] })
        }
      ) })
    ] });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page receipt", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page-header", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: volver, children: volverLabel }),
          " / Constancia"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Constancia de entrega" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page-header-actions", children: /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "btn btn-primary", onClick: () => window.print(), children: "Imprimir o guardar en PDF" }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "receipt-doc", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "UNIVERSIDAD DE LIMA · FACULTAD DE INGENIERÍA" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Constancia de entrega de equipo" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "receipt-grid", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "CÓDIGO DE PRÉSTAMO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mono strong", children: c.codigo })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "ESTUDIANTE" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: c.estudiante }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "cell-sub", children: c.estudianteInfo })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "CURSO ASOCIADO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: c.curso }),
          c.docente && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "cell-sub", children: [
            "Docente: ",
            c.docente
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "EQUIPO Y UNIDAD" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: c.equipo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mono", children: c.unidad })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "FECHAS" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mono", children: [
            "Entrega: ",
            c.entrega
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mono", children: [
            "Devolución: ",
            c.devolucion
          ] })
        ] })
      ] }),
      c.observaciones && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "ESTADO INICIAL" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
        c.observaciones
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "ACCESORIOS ENTREGADOS" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "table", style: { marginBottom: 20 }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ACCESORIO" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { children: "ENTREGADO" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: c.accesorios.map(([a, ok]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: a }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("td", { children: ok })
        ] }, a)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "receipt-legal", children: [
        "Declaro recibir el equipo en las condiciones descritas y me comprometo a devolverlo en la fecha pactada. El retraso genera una penalidad de ",
        c.penalidad,
        " por día y suspende nuevos préstamos."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "signatures", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "Firma del estudiante" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: "Firma del encargado de almacén" })
      ] })
    ] })
  ] });
}
function aFecha(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function diasDelRango(desde, hasta) {
  if (!desde || !hasta) return 0;
  return Math.round((aFecha(hasta) - aFecha(desde)) / 864e5) + 1;
}
const listarEquiposReservables = () => apiGet("/api/v1/reservas/equipos");
const calendarioDe = (equipoId, anio, mes) => apiGet("/api/v1/reservas/calendario", { equipo: equipoId, anio, mes });
const validarReserva = ({ equipoId, desde, hasta }) => apiPost("/api/v1/reservas/validacion", { equipoId, desde, hasta });
const crearReserva = ({ equipoId, desde, hasta, motivo, curso }) => apiPost("/api/v1/reservas", { equipoId, desde, hasta, motivo, curso });
const misReservas = (estado = "") => apiGet("/api/v1/mis-reservas", { estado });
const cancelarReserva = (reservaId) => apiPost("/api/v1/mis-reservas/" + seg(reservaId) + "/cancelacion");
const convertirEnSolicitud = (reservaId) => apiPost("/api/v1/mis-reservas/" + seg(reservaId) + "/conversion");
const listarReservasAlmacen = () => apiGet("/api/v1/reservas");
const listarListaEspera = () => apiGet("/api/v1/lista-espera");
const asignarDeLista = (turnoId) => apiPost("/api/v1/lista-espera/" + seg(turnoId) + "/asignacion");
export {
  DeliveryReceiptPage as D,
  MyAccountPage as M,
  listarListaEspera as a,
  asignarDeLista as b,
  crearReserva as c,
  listarEquiposReservables as d,
  calendarioDe as e,
  diasDelRango as f,
  cancelarReserva as g,
  convertirEnSolicitud as h,
  listarReservasAlmacen as l,
  misReservas as m,
  validarReserva as v
};
