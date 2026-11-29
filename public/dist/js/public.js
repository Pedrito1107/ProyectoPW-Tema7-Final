import { u as useInventory, r as reactExports, j as jsxRuntimeExports, L as Link, b as useSearchParams, a as useAuth, p as plural, _ as CARRERAS, ac as CICLOS, ad as PASSWORD_RULE, ae as validateStudentRegistration, l as hasErrors, af as ALMACENES, ag as validateManagerRegistration, ah as isStrongPassword, ai as isInstitutionalEmail, f as useParams, N as NotFoundContent, c as Spinner, e as EquipmentPhoto, aj as today, E as ESTADOS_UNIDAD, a1 as client, a2 as React, a3 as BrowserRouter, ak as AuthProvider, a4 as ToastProvider, a8 as InventoryProvider, a5 as Routes, a6 as Route, al as PublicLayout, ab as Outlet } from "./NotFoundPage.js";
import { a as CondicionesFicha } from "./conditions.js";
import { C as CatalogPage } from "./CatalogPage.js";
const PASOS = [
  ["Solicita con anticipación", "El encargado responde en un máximo de 24 horas hábiles."],
  ["Recoge con tu carné", "Verifica los accesorios en la entrega y firma la constancia."],
  ["Devuelve a tiempo", "Cada día de retraso genera penalidad y bloquea nuevos préstamos."]
];
function LandingPage() {
  const { equipos, loading } = useInventory();
  const [busqueda, setBusqueda] = reactExports.useState("");
  const destacados = equipos.filter((e) => !e.borrador && e.resumen.total - e.resumen.baja > 0).slice(0, 4);
  function buscar(e) {
    e.preventDefault();
    window.location.href = "/public/catalogo?q=" + encodeURIComponent(busqueda.trim());
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "landing-page", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "landing-main", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "hero", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hero-content", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "hero-text", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Reserva el equipo del laboratorio antes de tu práctica" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Busca por equipo o categoría, revisa cuántas unidades hay libres y solicita el préstamo con tus fechas. Recojo en el Almacén H-102." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "search-box", onSubmit: buscar, role: "search", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              type: "text",
              placeholder: "Busca un equipo: «osciloscopio» o «robótica»",
              value: busqueda,
              onChange: (e) => setBusqueda(e.target.value),
              "aria-label": "Buscar equipo"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", children: "Buscar" })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hero-image", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "fotografía del almacén · 520 × 300" }) })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "featured", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "landing-section-content", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "featured-header", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Equipos destacados" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/catalogo", children: "Ver todo el catálogo →" })
      ] }),
      loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "loading", children: "Cargando equipos…" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "equipment-grid", children: destacados.map((e) => {
        const activas = e.resumen.total - e.resumen.baja;
        return /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/public/equipos/" + e.id, className: "equipment-card equipment-card-link", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "equipment-thumb" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "equipment-info", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: e.nombre }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              e.marca,
              " · ",
              e.categoria.toLowerCase()
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { className: "stock " + (e.resumen.disponible > 0 ? "available" : "warning"), children: [
              e.resumen.disponible,
              " / ",
              activas,
              " libres"
            ] })
          ] })
        ] }, e.id);
      }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("section", { className: "steps", children: PASOS.map(([titulo, texto], i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "step", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "step-number", children: i + 1 }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { children: titulo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: texto })
        ] })
      ] }, titulo)) })
    ] }) })
  ] }) });
}
function LoginPage() {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [correo, setCorreo] = reactExports.useState("");
  const [password, setPassword] = reactExports.useState("");
  const [recordar, setRecordar] = reactExports.useState(false);
  const [loading, setLoading] = reactExports.useState(false);
  const [error, setError] = reactExports.useState(
    searchParams.get("error") === "1" ? { tipo: "credenciales", texto: "Correo o contraseña incorrectos." } : null
  );
  const [bloqueada, setBloqueada] = reactExports.useState(null);
  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const { redirect, aviso } = await login(correo, password, searchParams.get("next") || "", recordar);
      if ((aviso == null ? void 0 : aviso.tipo) === "bloqueada") {
        setBloqueada({ ...aviso, redirect });
        setLoading(false);
        return;
      }
      window.location.href = redirect;
    } catch (err) {
      setPassword("");
      if (err.status === 401) {
        setError({
          tipo: "credenciales",
          texto: "Correo o contraseña incorrectos. Te " + (err.intentosRestantes === 1 ? "queda " : "quedan ") + plural(err.intentosRestantes, "intento", "intentos") + "."
        });
      } else if (err.status === 429) {
        setError({ tipo: "intentos", texto: err.message });
      } else if (err.status === 400) {
        setError({ tipo: "campos", texto: err.message });
      } else {
        setError({ tipo: "servidor", texto: err.message });
      }
      setLoading(false);
    }
  }
  const passwordConError = (error == null ? void 0 : error.tipo) === "credenciales";
  const enlace = loading ? "login-link-disabled" : void 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "login-content", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "form",
    {
      className: "login-card",
      action: "/login",
      method: "POST",
      onSubmit,
      noValidate: true,
      "aria-busy": loading,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "hidden",
            name: "next",
            value: searchParams.get("next") || ""
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "Inicia sesión" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "login-description", children: "Usa tu correo institucional para solicitar y seguir tus préstamos." }),
        bloqueada && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "login-message login-message-blocked",
            role: "alert",
            children: [
              bloqueada.deuda ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                "Cuenta bloqueada: penalidad pendiente de ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "mono", children: bloqueada.deuda }),
                bloqueada.prestamo && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                  " por el préstamo ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "mono", children: bloqueada.prestamo })
                ] }),
                "."
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: "Cuenta bloqueada por incumplimiento." }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Puedes ingresar para ver tu historial, pero no solicitar equipos hasta regularizar en Tesorería." })
            ]
          }
        ),
        error && !bloqueada && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "login-message login-message-error",
            role: "alert",
            children: error.texto
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "login-field", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "loginUser", children: "CORREO INSTITUCIONAL" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "loginUser",
              name: "username",
              type: "email",
              autoComplete: "username",
              placeholder: "tucorreo@aloe.ulima.edu.pe",
              value: correo,
              onChange: (e) => setCorreo(e.target.value),
              disabled: loading || !!bloqueada,
              required: true
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "login-field", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "loginPassword", children: "CONTRASEÑA" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "input",
            {
              id: "loginPassword",
              name: "password",
              type: "password",
              autoComplete: "current-password",
              placeholder: "••••••••",
              value: password,
              onChange: (e) => {
                setPassword(e.target.value);
                if (passwordConError) setError(null);
              },
              className: passwordConError ? "login-input-error" : void 0,
              "aria-invalid": passwordConError,
              "aria-describedby": passwordConError ? "loginPasswordError" : void 0,
              disabled: loading || !!bloqueada,
              required: true
            }
          ),
          passwordConError && /* @__PURE__ */ jsxRuntimeExports.jsx("small", { id: "loginPasswordError", className: "login-field-error", children: "Verifica tus datos e inténtalo otra vez." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "login-options", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "login-remember" + (loading ? " login-link-disabled" : ""), children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                name: "remember",
                type: "checkbox",
                checked: recordar,
                onChange: (e) => setRecordar(e.target.checked),
                disabled: loading
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Recordarme" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/recover-password", className: enlace, "aria-disabled": loading, children: "¿Olvidaste tu contraseña?" })
        ] }),
        bloqueada ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            className: "login-main-button",
            onClick: () => {
              window.location.href = bloqueada.redirect;
            },
            children: "Ingresar a ver mi historial"
          }
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "submit",
            className: "login-main-button",
            disabled: loading,
            children: loading ? "Ingresando…" : "Ingresar"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "login-create-account", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "¿No tienes cuenta?" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/register", className: enlace, "aria-disabled": loading, children: "Crear cuenta" })
        ] })
      ]
    }
  ) });
}
const EMPTY$1 = {
  nombres: "",
  apellidos: "",
  carrera: "",
  ciclo: "",
  correo: "",
  password: "",
  confirmar: "",
  reglamento: false
};
function RegisterStudentPage() {
  const { registerStudent } = useAuth();
  const [form, setForm] = reactExports.useState(EMPTY$1);
  const [errors, setErrors] = reactExports.useState({});
  const [serverError, setServerError] = reactExports.useState("");
  const [saving, setSaving] = reactExports.useState(false);
  const [created, setCreated] = reactExports.useState(null);
  function onChange(e) {
    const { name, value, type, checked } = e.target;
    const next = { ...form, [name]: type === "checkbox" ? checked : value };
    setForm(next);
    if (errors[name]) {
      const nuevos = validateStudentRegistration(next);
      setErrors({ ...errors, [name]: nuevos[name] });
    }
  }
  function onBlur(e) {
    const { name } = e.target;
    if (form[name] === "") return;
    const nuevos = validateStudentRegistration(form);
    setErrors({ ...errors, [name]: nuevos[name] });
  }
  async function crearCuenta(e) {
    e.preventDefault();
    setServerError("");
    const nuevos = validateStudentRegistration(form);
    setErrors(nuevos);
    if (hasErrors(nuevos)) return;
    setSaving(true);
    try {
      const user = await registerStudent(form);
      setCreated(user);
      setForm(EMPTY$1);
    } catch (err) {
      if (err.fields && hasErrors(err.fields)) setErrors(err.fields);
      setServerError(err.status === 409 ? err.message + " Inicia sesión o recupera tu contraseña." : err.message);
    } finally {
      setSaving(false);
    }
  }
  const totalErrores = Object.values(errors).filter(Boolean).length;
  const inputClass = (name) => errors[name] ? "student-register-input-error" : "";
  if (created) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "student-register-content", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-success", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "student-register-success-icon", children: "✓" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Cuenta creada" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
        "Enviamos un enlace de verificación a ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: created.correo }),
        ". Válido por 24 horas."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-success-actions", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "student-register-success-secondary", onClick: () => setCreated(null), children: "Volver" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/login", className: "student-register-success-button", children: "Ir a iniciar sesión" })
      ] })
    ] }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "student-register-content", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "student-register-card", onSubmit: crearCuenta, noValidate: true, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "Crea tu cuenta de estudiante" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "student-register-description", children: "Solo se admiten correos @aloe.ulima.edu.pe. La cuenta se activa con el enlace de verificación." }),
    serverError && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "student-register-result student-register-result-error", role: "alert", children: serverError }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "student-register-section-title", children: "DATOS PERSONALES" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "studentNames", children: "NOMBRES" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "studentNames",
            name: "nombres",
            type: "text",
            placeholder: "Renzo Andrés",
            value: form.nombres,
            onChange,
            className: inputClass("nombres")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "student-register-field-error", children: errors.nombres })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "studentLastNames", children: "APELLIDOS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "studentLastNames",
            name: "apellidos",
            type: "text",
            placeholder: "Mendoza Cárdenas",
            value: form.apellidos,
            onChange,
            className: inputClass("apellidos")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "student-register-field-error", children: errors.apellidos })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "studentCareer", children: "CARRERA" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { id: "studentCareer", name: "carrera", value: form.carrera, onChange, className: inputClass("carrera"), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Selecciona una carrera" }),
          CARRERAS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c, children: c }, c))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "student-register-field-error", children: errors.carrera })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "studentCycle", children: "CICLO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { id: "studentCycle", name: "ciclo", value: form.ciclo, onChange, className: inputClass("ciclo"), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Selecciona" }),
          CICLOS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: c, children: [
            c,
            ".º"
          ] }, c))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "student-register-field-error", children: errors.ciclo })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "student-register-section-title student-register-access-title", children: "ACCESO" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-field", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "studentEmail", children: "CORREO INSTITUCIONAL" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          id: "studentEmail",
          name: "correo",
          type: "email",
          placeholder: "nombre@aloe.ulima.edu.pe",
          value: form.correo,
          onChange,
          onBlur,
          className: inputClass("correo")
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "student-register-field-error", children: errors.correo })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "studentPassword", children: "CONTRASEÑA" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "studentPassword",
            name: "password",
            type: "password",
            placeholder: "••••••••",
            autoComplete: "new-password",
            value: form.password,
            onChange,
            onBlur,
            className: inputClass("password")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "student-register-field-error", children: errors.password }),
        !errors.password && /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: PASSWORD_RULE })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "studentConfirmPassword", children: "CONFIRMAR CONTRASEÑA" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "studentConfirmPassword",
            name: "confirmar",
            type: "password",
            placeholder: "••••••••",
            autoComplete: "new-password",
            value: form.confirmar,
            onChange,
            onBlur,
            className: inputClass("confirmar")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "student-register-field-error", children: errors.confirmar })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "student-register-rules", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { name: "reglamento", type: "checkbox", checked: form.reglamento, onChange }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Acepto el reglamento de préstamo de equipos y me responsabilizo por el cuidado y la devolución de las unidades asignadas." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "student-register-field-error", children: errors.reglamento }),
    totalErrores > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-summary student-register-summary-error", children: [
      "Revisa ",
      totalErrores,
      " ",
      totalErrores === 1 ? "campo" : "campos",
      " antes de continuar."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "student-register-actions", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public", className: "student-register-cancel", children: "Cancelar" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "student-register-submit", disabled: saving, children: saving ? "Creando cuenta…" : "Crear cuenta" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "register-switch", children: [
      "¿Eres personal del almacén? ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/register-manager", children: "Regístrate como encargado" })
    ] })
  ] }) });
}
const EMPTY = {
  nombres: "",
  apellidos: "",
  correo: "",
  password: "",
  confirmar: "",
  almacen: "",
  anexo: ""
};
function RegisterManagerPage() {
  const { registerManager } = useAuth();
  const [form, setForm] = reactExports.useState(EMPTY);
  const [errors, setErrors] = reactExports.useState({});
  const [serverError, setServerError] = reactExports.useState("");
  const [saving, setSaving] = reactExports.useState(false);
  const [created, setCreated] = reactExports.useState(null);
  function onChange(e) {
    const { name, value } = e.target;
    const next = { ...form, [name]: value };
    setForm(next);
    if (errors[name]) {
      const nuevos = validateManagerRegistration(next);
      setErrors({ ...errors, [name]: nuevos[name] });
    }
  }
  function onBlur(e) {
    const { name } = e.target;
    if (form[name] === "") return;
    const nuevos = validateManagerRegistration(form);
    setErrors({ ...errors, [name]: nuevos[name] });
  }
  async function registrar(e) {
    e.preventDefault();
    setServerError("");
    const nuevos = validateManagerRegistration(form);
    setErrors(nuevos);
    if (hasErrors(nuevos)) return;
    setSaving(true);
    try {
      const user = await registerManager(form);
      setCreated(user);
      setForm(EMPTY);
    } catch (err) {
      if (err.fields && hasErrors(err.fields)) setErrors(err.fields);
      setServerError(err.status === 409 ? err.message + " Inicia sesión o comunícate con el administrador." : err.message);
    } finally {
      setSaving(false);
    }
  }
  const totalErrores = Object.values(errors).filter(Boolean).length;
  const inputClass = (name) => errors[name] ? "manager-register-input-error" : "";
  if (created) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "manager-register-content", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-success", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "manager-register-success-icon", children: "✓" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Solicitud de registro enviada" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
        "La cuenta de ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: created.correo }),
        " fue registrada correctamente."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
        "Almacén asignado: ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: created.almacen })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "manager-register-pending", children: "Estado: Pendiente de aprobación" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "manager-register-success-help", children: "El encargado podrá iniciar sus funciones cuando el jefe de laboratorio apruebe la cuenta." }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-success-actions", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: "manager-register-success-secondary", onClick: () => setCreated(null), children: "Volver" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/login", className: "manager-register-success-button", children: "Ir a iniciar sesión" })
      ] })
    ] }) });
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "manager-register-content", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { className: "manager-register-card", onSubmit: registrar, noValidate: true, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "Registro de encargado de almacén" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "manager-register-description", children: "El alta queda pendiente hasta que el jefe de laboratorio la apruebe. Solo se admiten correos @aloe.ulima.edu.pe." }),
    serverError && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "manager-register-result manager-register-result-error", role: "alert", children: serverError }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "manager-register-section-title", children: "DATOS PERSONALES" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "managerNames", children: "NOMBRES" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "managerNames",
            name: "nombres",
            type: "text",
            placeholder: "Elena Sofía",
            value: form.nombres,
            onChange,
            className: inputClass("nombres")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "manager-register-field-error", children: errors.nombres })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "managerLastNames", children: "APELLIDOS" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "managerLastNames",
            name: "apellidos",
            type: "text",
            placeholder: "Rivas Talledo",
            value: form.apellidos,
            onChange,
            className: inputClass("apellidos")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "manager-register-field-error", children: errors.apellidos })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "manager-register-section-title", children: "ACCESO" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-field", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "managerEmail", children: "CORREO INSTITUCIONAL" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "input",
        {
          id: "managerEmail",
          name: "correo",
          type: "email",
          placeholder: "encargado@aloe.ulima.edu.pe",
          value: form.correo,
          onChange,
          onBlur,
          className: inputClass("correo")
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "manager-register-field-error", children: errors.correo }),
      !errors.correo && /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: "Debe terminar en @aloe.ulima.edu.pe" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "managerPassword", children: "CONTRASEÑA" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "managerPassword",
            name: "password",
            type: "password",
            placeholder: "••••••••",
            autoComplete: "new-password",
            value: form.password,
            onChange,
            onBlur,
            className: inputClass("password")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "manager-register-field-error", children: errors.password }),
        !errors.password && /* @__PURE__ */ jsxRuntimeExports.jsx("small", { children: PASSWORD_RULE })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "managerConfirmPassword", children: "CONFIRMAR CONTRASEÑA" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "managerConfirmPassword",
            name: "confirmar",
            type: "password",
            placeholder: "••••••••",
            autoComplete: "new-password",
            value: form.confirmar,
            onChange,
            onBlur,
            className: inputClass("confirmar")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "manager-register-field-error", children: errors.confirmar })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "manager-register-section-title", children: "ASIGNACIÓN" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-row", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "managerWarehouse", children: "ALMACÉN ASIGNADO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("select", { id: "managerWarehouse", name: "almacen", value: form.almacen, onChange, className: inputClass("almacen"), children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: "", children: "Selecciona un almacén" }),
          ALMACENES.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: a, children: a }, a))
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "manager-register-field-error", children: errors.almacen })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-field", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "managerPhone", children: "ANEXO TELEFÓNICO" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            id: "managerPhone",
            name: "anexo",
            type: "text",
            inputMode: "numeric",
            maxLength: "4",
            placeholder: "3120",
            value: form.anexo,
            onChange,
            onBlur,
            className: inputClass("anexo")
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "manager-register-field-error", children: errors.anexo })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-warning", children: [
      "La cuenta se crea en estado ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "«Pendiente de aprobación»" }),
      ". Hasta entonces no podrá aprobar solicitudes ni registrar entregas."
    ] }),
    totalErrores > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-summary manager-register-summary-error", children: [
      "Revisa ",
      totalErrores,
      " ",
      totalErrores === 1 ? "campo" : "campos",
      " antes de continuar."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "manager-register-actions", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public", className: "manager-register-cancel", children: "Cancelar" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "submit", className: "manager-register-submit", disabled: saving, children: saving ? "Registrando…" : "Registrar encargado" })
    ] })
  ] }) });
}
const REENVIO_SEGUNDOS = 45;
function Progress({ step }) {
  const item = (n) => {
    if (n < step) {
      return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "recover-progress-item completed", children: "✓" });
    }
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "recover-progress-item" + (n === step ? " active" : ""),
        children: n
      }
    );
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "recover-progress", children: [
    item(1),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "recover-progress-line" + (step > 1 ? " active-line" : "")
      }
    ),
    item(2),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "recover-progress-line" + (step > 2 ? " active-line" : "")
      }
    ),
    item(3)
  ] });
}
function RecoverPasswordPage() {
  const [step, setStep] = reactExports.useState(1);
  const [correo, setCorreo] = reactExports.useState("");
  const [password, setPassword] = reactExports.useState("");
  const [confirmar, setConfirmar] = reactExports.useState("");
  const [errors, setErrors] = reactExports.useState({});
  const [generalError, setGeneralError] = reactExports.useState("");
  const [loading, setLoading] = reactExports.useState(false);
  const [segundos, setSegundos] = reactExports.useState(0);
  const usuarios = [
    "estudiante@aloe.ulima.edu.pe",
    "rmendoza@aloe.ulima.edu.pe",
    "bloqueado@aloe.ulima.edu.pe",
    "encargado@aloe.ulima.edu.pe"
  ];
  reactExports.useEffect(() => {
    if (segundos <= 0) return;
    const timer = setTimeout(() => {
      setSegundos(segundos - 1);
    }, 1e3);
    return () => clearTimeout(timer);
  }, [segundos]);
  function enviarEnlace(e) {
    e == null ? void 0 : e.preventDefault();
    setErrors({});
    setGeneralError("");
    if (correo.trim() === "") {
      setErrors({
        correo: "Ingresa tu correo institucional."
      });
      return;
    }
    if (!isInstitutionalEmail(correo)) {
      setErrors({
        correo: "Ingresa un correo institucional válido."
      });
      return;
    }
    const correoLimpio = correo.trim().toLowerCase();
    let existe = false;
    for (let i = 0; i < usuarios.length; i++) {
      if (usuarios[i] === correoLimpio) {
        existe = true;
      }
    }
    if (!existe) {
      setErrors({
        correo: true
      });
      setGeneralError(
        "No encontramos una cuenta asociada a ese correo."
      );
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setStep(2);
      setSegundos(REENVIO_SEGUNDOS);
      setLoading(false);
    }, 500);
  }
  function guardarContrasena(e) {
    e.preventDefault();
    setGeneralError("");
    const nuevos = {};
    if (!isStrongPassword(password)) {
      nuevos.nueva = PASSWORD_RULE;
    }
    if (confirmar === "" || password !== confirmar) {
      nuevos.confirmar = "Las contraseñas no coinciden.";
    }
    setErrors(nuevos);
    if (Object.keys(nuevos).length > 0) {
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(4);
    }, 500);
  }
  const fuerza = password === "" ? null : isStrongPassword(password) ? "safe" : "weak";
  const mmss = "00:" + String(segundos).padStart(2, "0");
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { className: "recover-content", children: [
    step === 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "form",
      {
        className: "recover-card",
        onSubmit: enviarEnlace,
        noValidate: true,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Progress, { step: 1 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "Recupera tu acceso" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "recover-description", children: "Te enviaremos un enlace para crear una contraseña nueva. El enlace expira en 60 minutos." }),
          generalError && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "\n                recover-general-message\n                recover-general-error\n              ",
              role: "alert",
              children: generalError
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "recover-field", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "recoverEmail", children: "CORREO INSTITUCIONAL" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "recoverEmail",
                type: "email",
                placeholder: "nombre@aloe.ulima.edu.pe",
                value: correo,
                onChange: (e) => setCorreo(e.target.value),
                disabled: loading,
                className: errors.correo ? "recover-input-error" : ""
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "recover-field-error", children: typeof errors.correo === "string" ? errors.correo : "" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              className: "recover-main-button",
              disabled: loading,
              children: loading ? "Enviando…" : "Enviar enlace"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "a",
            {
              href: "/public/login",
              className: "recover-back-login",
              children: "Volver al inicio de sesión"
            }
          )
        ]
      }
    ),
    step === 2 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "recover-card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Progress, { step: 2 }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "recover-mail-icon", children: "✉" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Revisa tu correo" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "recover-step2-text", children: [
        "Enviamos el enlace a",
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: correo.trim() }),
        ".",
        /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
        segundos > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          "Podrás reenviarlo en ",
          mmss,
          "."
        ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            className: "recover-link-button",
            onClick: enviarEnlace,
            disabled: loading,
            children: "Reenviar enlace"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          className: "\n              recover-main-button\n              recover-open-link\n            ",
          onClick: () => setStep(3),
          children: "Simular apertura del enlace"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "a",
        {
          href: "/public/login",
          className: "recover-back-login",
          children: "Volver al inicio de sesión"
        }
      )
    ] }),
    step === 3 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "form",
      {
        className: "recover-card",
        onSubmit: guardarContrasena,
        noValidate: true,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Progress, { step: 3 }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { children: "Crea una nueva contraseña" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "recover-description", children: "Ingresa una nueva contraseña para recuperar el acceso a tu cuenta." }),
          generalError && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "\n                recover-general-message\n                recover-general-error\n              ",
              role: "alert",
              children: generalError
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "recover-field", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "recoverNewPassword", children: "NUEVA CONTRASEÑA" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "recoverNewPassword",
                type: "password",
                autoComplete: "new-password",
                placeholder: "••••••••",
                value: password,
                onChange: (e) => setPassword(e.target.value),
                className: errors.nueva ? "recover-input-error" : ""
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "recover-field-error", children: errors.nueva })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "recover-strength", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "recover-strength-track", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "recover-strength-fill" + (fuerza ? " recover-strength-" + fuerza : "")
              }
            ) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: "recover-strength-text" + (fuerza ? " recover-strength-text-" + fuerza : ""),
                children: fuerza === "safe" ? "Segura" : fuerza === "weak" ? "Débil" : ""
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "recover-field", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "recoverConfirmPassword", children: "CONFIRMAR CONTRASEÑA" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "recoverConfirmPassword",
                type: "password",
                autoComplete: "new-password",
                placeholder: "••••••••",
                value: confirmar,
                onChange: (e) => setConfirmar(e.target.value),
                className: errors.confirmar ? "recover-input-error" : ""
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "recover-field-error", children: errors.confirmar })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "submit",
              className: "recover-main-button",
              disabled: loading,
              children: loading ? "Guardando…" : "Guardar contraseña"
            }
          )
        ]
      }
    ),
    step === 4 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "recover-success", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "recover-success-icon", children: "✓" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { children: "Contraseña actualizada" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Tu contraseña se cambió correctamente. Ya puedes iniciar sesión con tu nueva contraseña." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          className: "btn btn-primary recover-login-btn",
          onClick: () => navigate("/public/login"),
          children: "Ir a iniciar sesión"
        }
      )
    ] })
  ] });
}
const REGLAS = [
  "Solo estudiantes con correo @aloe.ulima.edu.pe y sin deudas pendientes pueden solicitar equipos.",
  "Cada equipo tiene una duración máxima de préstamo, indicada en su ficha.",
  "Al recoger, verifica los accesorios junto al encargado y firma la constancia de entrega.",
  "Devuelve el equipo en la fecha pactada antes de las 19:00 en el almacén de recojo.",
  "Cada día de retraso genera la penalidad indicada en la ficha y bloquea nuevos préstamos hasta regularizar en Tesorería.",
  "Los daños o faltantes se registran en la devolución y la unidad pasa a mantenimiento."
];
function RulesPage() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page page-narrow", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Reglas del préstamo" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card", children: /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "rules", children: REGLAS.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: r }, r)) }) })
  ] });
}
function HelpPage() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page page-narrow", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: "Ayuda" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
        "¿Tienes dudas sobre un préstamo? Escribe a ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "almacen.equipos@ulima.edu.pe" }),
        " o llama al anexo 3120."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Horario de atención del Almacén H-102: lunes a viernes de 08:00 a 19:00." })
    ] })
  ] });
}
function PublicEquipmentPage() {
  const { id } = useParams();
  const { getFichaPublica } = useInventory();
  const { user } = useAuth();
  const [equipo, setEquipo] = reactExports.useState(null);
  const [notFound, setNotFound] = reactExports.useState(false);
  reactExports.useEffect(() => {
    getFichaPublica(id).then(setEquipo).catch(() => setNotFound(true));
  }, [getFichaPublica, id]);
  if (notFound) return /* @__PURE__ */ jsxRuntimeExports.jsx(NotFoundContent, {});
  if (!equipo) return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Spinner, {}) });
  const disponibles = equipo.unidades.filter((u) => u.estado === "disponible").length;
  const solicitarHref = "/student/solicitar/" + equipo.id;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "breadcrumb", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/catalogo", children: "Catálogo" }),
      " /",
      " ",
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/catalogo?categoria=" + encodeURIComponent(equipo.categoria), children: equipo.categoria }),
      " / ",
      equipo.nombre
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ficha", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(EquipmentPhoto, { equipo, size: "xl" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "ficha-thumbs", children: equipo.fotos.length > 0 ? equipo.fotos.map((url, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "photo" + (i === 0 ? " sel" : ""), children: /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: url, alt: equipo.nombre }) }, url)) : [0, 1, 2].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "photo" + (i === 0 ? " sel" : "") }, i)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card ficha-info", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "page-title", children: equipo.nombre }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "page-subtitle", children: [
          equipo.marca,
          " · ",
          equipo.modelo,
          " · ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: equipo.categoria })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "ficha-description", children: equipo.descripcion }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "ACCESORIOS INCLUIDOS" }),
        equipo.accesorios.length ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chips", children: equipo.accesorios.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "chip", children: a }, a)) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted", children: "No incluye accesorios." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ficha-conditions", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Condiciones del préstamo" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CondicionesFicha, { c: equipo.condiciones })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "card availability", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "section-label", children: "DISPONIBILIDAD ACTUAL" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "availability-number", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: disponibles ? "text-success" : "text-danger", children: [
          disponibles,
          " de ",
          equipo.unidades.length
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "availability-note", children: [
          "unidades libres hoy, ",
          today()
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "unit-list", children: equipo.unidades.map((u) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: u.estado === "disponible" ? "on" : "", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "unit-code-line", children: u.codigo }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "unit-status " + u.estado, children: ESTADOS_UNIDAD[u.estado] })
        ] }, u.id)) }),
        !user && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/public/login?next=" + encodeURIComponent(solicitarHref), className: "btn btn-primary btn-block", children: "Solicitar préstamo" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "availability-login", children: "Necesitas iniciar sesión para solicitar." })
        ] }),
        (user == null ? void 0 : user.rol) === "estudiante" && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "a",
          {
            href: solicitarHref,
            className: "btn btn-primary btn-block" + (disponibles ? "" : " disabled"),
            "aria-disabled": !disponibles,
            onClick: (e) => {
              if (!disponibles) e.preventDefault();
            },
            children: "Solicitar préstamo"
          }
        ),
        (user == null ? void 0 : user.rol) === "encargado" && /* @__PURE__ */ jsxRuntimeExports.jsx("a", { href: "/manager/inventario/" + equipo.id, className: "btn btn-secondary btn-block", children: "Gestionar en inventario" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "availability-pickup", children: [
          "Recojo en ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: equipo.almacen }),
          ", lunes a viernes de 08:00 a 19:00."
        ] })
      ] })
    ] })
  ] });
}
function Shell() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(PublicLayout, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(Outlet, {}) });
}
function App() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Routes, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Route, { element: /* @__PURE__ */ jsxRuntimeExports.jsx(Shell, {}), children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/public", element: /* @__PURE__ */ jsxRuntimeExports.jsx(LandingPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/public/login", element: /* @__PURE__ */ jsxRuntimeExports.jsx(LoginPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/public/register", element: /* @__PURE__ */ jsxRuntimeExports.jsx(RegisterStudentPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/public/register-manager", element: /* @__PURE__ */ jsxRuntimeExports.jsx(RegisterManagerPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/public/recover-password", element: /* @__PURE__ */ jsxRuntimeExports.jsx(RecoverPasswordPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/public/reglas", element: /* @__PURE__ */ jsxRuntimeExports.jsx(RulesPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/public/ayuda", element: /* @__PURE__ */ jsxRuntimeExports.jsx(HelpPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/public/equipos/:id", element: /* @__PURE__ */ jsxRuntimeExports.jsx(PublicEquipmentPage, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "/public/catalogo", element: /* @__PURE__ */ jsxRuntimeExports.jsx(CatalogPage, { base: "/public" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { path: "*", element: /* @__PURE__ */ jsxRuntimeExports.jsx(NotFoundContent, {}) })
  ] }) });
}
const container = document.getElementById("root");
if (container) {
  client.createRoot(container).render(
    /* @__PURE__ */ jsxRuntimeExports.jsx(React.StrictMode, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(BrowserRouter, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(AuthProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(ToastProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(InventoryProvider, { cargarListado: false, children: /* @__PURE__ */ jsxRuntimeExports.jsx(App, {}) }) }) }) }) })
  );
}
