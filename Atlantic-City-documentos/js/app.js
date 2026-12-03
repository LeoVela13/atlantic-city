/* =========================================================
   ATLANTIC CITY - CRM
   Archivo: js/app.js
   Supabase + Dashboard + CRUD + Segmentación
========================================================= */

(() => {
    "use strict";

    // 1. CONEXIÓN

    const db = window.supabaseClient;

    if (!db) {
        console.error("No se encontró la conexión con Supabase.");
        return;
    }

    const $ = id => document.getElementById(id);

    const pageContent = $("page-content");
    const pageTitle = $("page-title");
    const crumb = $("crumb");
    const navigation = $("navigation");
    const recordDialog = $("record-dialog");
    const recordForm = $("record-form");
    const dialogTitle = $("dialog-title");
    const formFields = $("form-fields");
    const toast = $("toast");

    if (!pageContent || !navigation) return;

    let currentPage = "dashboard";
    let editingRecord = null;
    let toastTimer = null;

    // 2. CONFIGURACIÓN DE MÓDULOS

    const modules = {
        cliente: {
            title: "Clientes",
            table: "cliente",
            id: "id_cliente",
            prefix: "CLI",
            columns: [
                ["id_cliente", "Código"],
                ["tipo_documento", "Tipo de documento"],
                ["dni", "Número de documento"],
                ["nombre", "Nombre"],
                ["apellidos", "Apellidos"],
                ["telefono", "Teléfono"],
                ["correo", "Correo"]
            ],
            fields: [
                {
                    name: "tipo_documento",
                    label: "Tipo de documento",
                    type: "select",
                    options: ["DNI", "CE", "PASAPORTE"],
                    required: true
                },
                {
                    name: "dni",
                    label: "Número de documento",
                    required: true
                },
                {
                    name: "nombre",
                    label: "Nombre",
                    required: true
                },
                {
                    name: "apellidos",
                    label: "Apellidos",
                    required: true
                },
                {
                    name: "telefono",
                    label: "Teléfono"
                },
                {
                    name: "correo",
                    label: "Correo",
                    type: "email"
                },
                {
                    name: "direccion",
                    label: "Dirección"
                }
            ],
            search: [
                "tipo_documento",
                "dni",
                "nombre",
                "apellidos",
                "correo",
                "telefono"
            ]
        },

        visita: {
            title: "Visitas",
            table: "visita",
            id: "id_visita",
            prefix: "VIS",
            columns: [
                ["id_visita", "Código"],
                ["id_cliente", "Cliente"],
                ["fecha", "Fecha"],
                ["hora", "Hora"],
                ["observaciones", "Observaciones"]
            ],
            fields: [
                {
                    name: "id_cliente",
                    label: "Cliente",
                    type: "relation",
                    table: "cliente",
                    value: "id_cliente",
                    text: row => `${row.nombre} ${row.apellidos}`
                },
                {
                    name: "fecha",
                    label: "Fecha",
                    type: "date",
                    required: true
                },
                {
                    name: "hora",
                    label: "Hora",
                    type: "time"
                },
                {
                    name: "observaciones",
                    label: "Observaciones",
                    type: "textarea"
                }
            ],
            search: [
                "id_visita",
                "id_cliente",
                "observaciones"
            ]
        },

        promocion: {
            title: "Promociones",
            table: "promocion",
            id: "id_promocion",
            prefix: "PRO",
            columns: [
                ["id_promocion", "Código"],
                ["nombre", "Nombre"],
                ["tipo", "Tipo"],
                ["estado", "Estado"],
                ["fecha_inicio", "Inicio"],
                ["fecha_fin", "Fin"]
            ],
            fields: [
                {
                    name: "nombre",
                    label: "Nombre",
                    required: true
                },
                {
                    name: "tipo",
                    label: "Tipo",
                    required: true
                },
                {
                    name: "descripcion",
                    label: "Descripción",
                    type: "textarea"
                },
                {
                    name: "criterio",
                    label: "Criterio",
                    type: "textarea"
                },
                {
                    name: "fecha_inicio",
                    label: "Fecha de inicio",
                    type: "date"
                },
                {
                    name: "fecha_fin",
                    label: "Fecha de fin",
                    type: "date"
                },
                {
                    name: "estado",
                    label: "Estado",
                    type: "select",
                    options: [
                        "Activa",
                        "Inactiva",
                        "Finalizada"
                    ]
                }
            ],
            search: [
                "nombre",
                "tipo",
                "estado",
                "descripcion"
            ]
        },

        segmento: {
            title: "Segmentos",
            table: "segmento",
            id: "id_segmento",
            prefix: "SEG",
            columns: [
                ["id_segmento", "Código"],
                ["nombre", "Nombre"],
                ["id_segmento_padre", "Segmento padre"],
                ["vigencia", "Vigencia"],
                ["descripcion", "Descripción"]
            ],
            fields: [
                {
                    name: "nombre",
                    label: "Nombre",
                    required: true
                },
                {
                    name: "id_segmento_padre",
                    label: "Segmento padre",
                    type: "relation",
                    table: "segmento",
                    value: "id_segmento",
                    text: row => row.nombre,
                    nullable: true
                },
                {
                    name: "descripcion",
                    label: "Descripción",
                    type: "textarea"
                },
                {
                    name: "criterios",
                    label: "Criterios",
                    type: "textarea"
                },
                {
                    name: "vigencia",
                    label: "Vigencia (días)",
                    type: "number"
                }
            ],
            search: [
                "nombre",
                "descripcion",
                "criterios"
            ]
        },

        interaccion: {
            title: "Interacciones",
            table: "interaccion",
            id: "id_interaccion",
            prefix: "INT",
            columns: [
                ["id_interaccion", "Código"],
                ["id_cliente", "Cliente"],
                ["id_empleado", "Empleado"],
                ["fecha_hora", "Fecha y hora"],
                ["descripcion", "Descripción"]
            ],
            fields: [
                {
                    name: "id_cliente",
                    label: "Cliente",
                    type: "relation",
                    table: "cliente",
                    value: "id_cliente",
                    text: row => `${row.nombre} ${row.apellidos}`
                },
                {
                    name: "id_empleado",
                    label: "Empleado",
                    type: "relation",
                    table: "empleado",
                    value: "id_empleado",
                    text: row => `${row.nombre} ${row.apellidos}`
                },
                {
                    name: "fecha_hora",
                    label: "Fecha y hora",
                    type: "datetime-local",
                    required: true
                },
                {
                    name: "descripcion",
                    label: "Descripción",
                    type: "textarea",
                    required: true
                }
            ],
            search: [
                "id_interaccion",
                "descripcion"
            ]
        },

        incidencia: {
            title: "Incidencias",
            table: "incidencia",
            id: "id_incidencia",
            prefix: "INC",
            columns: [
                ["id_incidencia", "Código"],
                ["id_cliente", "Cliente"],
                ["id_empleado", "Empleado"],
                ["fecha_hora", "Fecha y hora"],
                ["tipo", "Tipo"],
                ["descripcion", "Descripción"],
                ["estado", "Estado"],
                ["solucion", "Solución"]
            ],
            fields: [
                {
                    name: "id_cliente",
                    label: "Cliente",
                    type: "relation",
                    table: "cliente",
                    value: "id_cliente",
                    text: row => `${row.nombre} ${row.apellidos}`
                },
                {
                    name: "id_empleado",
                    label: "Empleado",
                    type: "relation",
                    table: "empleado",
                    value: "id_empleado",
                    text: row => `${row.nombre} ${row.apellidos}`
                },
                {
                    name: "fecha_hora",
                    label: "Fecha y hora",
                    type: "datetime-local",
                    required: true
                },
                {
                    name: "tipo",
                    label: "Tipo",
                    required: true
                },
                {
                    name: "descripcion",
                    label: "Descripción",
                    type: "textarea"
                },
                {
                    name: "estado",
                    label: "Estado",
                    type: "select",
                    options: [
                        "Pendiente",
                        "En proceso",
                        "Resuelta"
                    ],
                    required: true
                },
                {
                    name: "solucion",
                    label: "Solución",
                    type: "textarea"
                }
            ],
            search: [
                "id_incidencia",
                "tipo",
                "descripcion",
                "estado",
                "solucion",
                "id_cliente"
            ]
        },

        empleado: {
            title: "Empleados",
            table: "empleado",
            id: "id_empleado",
            prefix: "EMP",
            columns: [
                ["id_empleado", "Código"],
                ["nombre", "Nombre"],
                ["apellidos", "Apellidos"],
                ["dni", "DNI"],
                ["id_cargo", "Cargo"],
                ["telefono", "Teléfono"],
                ["correo", "Correo"]
            ],
            fields: [
                {
                    name: "nombre",
                    label: "Nombre",
                    required: true
                },
                {
                    name: "apellidos",
                    label: "Apellidos",
                    required: true
                },
                {
                    name: "dni",
                    label: "DNI"
                },
                {
                    name: "id_cargo",
                    label: "Cargo",
                    type: "relation",
                    table: "cargo",
                    value: "id_cargo",
                    text: row => row.nombre
                },
                {
                    name: "telefono",
                    label: "Teléfono"
                },
                {
                    name: "correo",
                    label: "Correo",
                    type: "email"
                }
            ],
            search: [
                "nombre",
                "apellidos",
                "dni",
                "correo",
                "telefono"
            ]
        },

        juego: {
            title: "Juegos",
            table: "juego",
            id: "id_juego",
            prefix: "JUE",
            columns: [
                ["id_juego", "Código"],
                ["nombre", "Nombre"],
                ["id_tipo_juego", "Tipo de juego"],
                ["descripcion", "Descripción"]
            ],
            fields: [
                {
                    name: "nombre",
                    label: "Nombre",
                    required: true
                },
                {
                    name: "id_tipo_juego",
                    label: "Tipo de juego",
                    type: "relation",
                    table: "tipo_juego",
                    value: "id_tipo_juego",
                    text: row => row.nombre
                },
                {
                    name: "descripcion",
                    label: "Descripción",
                    type: "textarea"
                }
            ],
            search: ["nombre", "descripcion"]
        },

        cargo: {
            title: "Cargos",
            table: "cargo",
            id: "id_cargo",
            prefix: "CAR",
            columns: [
                ["id_cargo", "Código"],
                ["nombre", "Nombre"],
                ["descripcion", "Descripción"],
                ["salario_base", "Salario base"]
            ],
            fields: [
                {
                    name: "nombre",
                    label: "Nombre",
                    required: true
                },
                {
                    name: "descripcion",
                    label: "Descripción",
                    type: "textarea"
                },
                {
                    name: "salario_base",
                    label: "Salario base",
                    type: "number"
                }
            ],
            search: ["nombre", "descripcion"]
        },

        tipo_juego: {
            title: "Tipos de juego",
            table: "tipo_juego",
            id: "id_tipo_juego",
            prefix: "TIP",
            columns: [
                ["id_tipo_juego", "Código"],
                ["nombre", "Nombre"],
                ["descripcion", "Descripción"]
            ],
            fields: [
                {
                    name: "nombre",
                    label: "Nombre",
                    required: true
                },
                {
                    name: "descripcion",
                    label: "Descripción",
                    type: "textarea"
                }
            ],
            search: ["nombre", "descripcion"]
        }
    };

    // 3. FUNCIONES GENERALES

    function escapeHTML(value) {
        return String(value ?? "").replace(
            /[&<>"']/g,
            char => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[char]
        );
    }

    function showToast(message, type = "normal") {
        if (!toast) {
            alert(message);
            return;
        }

        toast.textContent = message;
        toast.style.display = "block";
        toast.dataset.type = type;

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.style.display = "none";
        }, 3500);
    }

    function generateId(prefix) {
        const time = Date.now()
            .toString(36)
            .toUpperCase();

        const random = Math.random()
            .toString(36)
            .slice(2, 6)
            .toUpperCase();

        return `${prefix}-${time}-${random}`;
    }

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(`${value}T00:00:00`);

        return Number.isNaN(date.getTime())
            ? value
            : date.toLocaleDateString("es-PE");
    }

    function formatDateTime(value) {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? value
            : date.toLocaleString("es-PE");
    }

    function displayValue(column, value) {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return "—";
        }

        if (column === "fecha_hora") {
            return formatDateTime(value);
        }

        if (
            column.includes("fecha") &&
            !column.includes("hora")
        ) {
            return formatDate(value);
        }

        return String(value);
    }

    function setPageHeading(title) {
        if (pageTitle) pageTitle.textContent = title;
        if (crumb) crumb.textContent = title;
    }

    function showError(title, error) {
        pageContent.innerHTML = `
            <div class="card">
                <h3>${escapeHTML(title)}</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    }

    // 4. NAVEGACIÓN

    function setActiveNavigation(page) {
        navigation
            .querySelectorAll(".nav-item")
            .forEach(button => {
                button.classList.toggle(
                    "active",
                    button.dataset.page === page
                );
            });
    }

    navigation.addEventListener("click", event => {
        const button = event.target.closest(".nav-item");

        if (!button || !button.dataset.page) return;

        navigate(button.dataset.page);
    });

    async function navigate(page) {
        currentPage = page;

        setActiveNavigation(page);

        try {
            if (page === "segmento") {

                if (
                    typeof window.mostrarSegmentacion
                    === "function"
                ) {
                    await window.mostrarSegmentacion();
                } else {
                    setPageHeading("Segmentos");
                    await renderModule("segmento");
                }

                return;
            }

            if (page === "dashboard") {
                setPageHeading("Dashboard");
                await renderDashboard();
                return;
            }

            if (page === "reportes") {
                setPageHeading("Reportes");
                await renderReports();
                return;
            }

            if (page === "solicitudes") {
                setPageHeading(
                    "Solicitudes de beneficios"
                );

                await renderRequests();
                return;
            }

            if (!modules[page]) {
                pageContent.innerHTML = `
                    <div class="card">
                        <h3>Módulo no disponible</h3>
                    </div>
                `;
                return;
            }

            setPageHeading(modules[page].title);

            await renderModule(page);

        } catch (error) {
            console.error(error);

            showError(
                "No se pudo cargar el módulo",
                error
            );
        }
    }

    // 5. DASHBOARD

    async function countRows(table) {
        const { count, error } = await db
            .from(table)
            .select("*", {
                count: "exact",
                head: true
            });

        if (error) throw error;

        return count || 0;
    }

    async function renderDashboard() {

        pageContent.innerHTML = `
            <div class="loading">
                Cargando indicadores...
            </div>
        `;

        try {
            const tables = [
                "cliente",
                "visita",
                "promocion",
                "empleado",
                "incidencia",
                "juego"
            ];

            const counts = await Promise.all(
                tables.map(countRows)
            );

            const stats = [
                [
                    "Clientes registrados",
                    counts[0],
                    "Usuarios en la base de datos"
                ],
                [
                    "Visitas registradas",
                    counts[1],
                    "Historial de visitas"
                ],
                [
                    "Promociones",
                    counts[2],
                    "Promociones registradas"
                ],
                [
                    "Empleados",
                    counts[3],
                    "Personal registrado"
                ],
                [
                    "Incidencias",
                    counts[4],
                    "Incidencias registradas"
                ],
                [
                    "Juegos",
                    counts[5],
                    "Juegos configurados"
                ]
            ];

            const { data, error } = await db
                .from("cliente")
                .select(
                    "id_cliente,nombre,apellidos,correo,created_at"
                )
                .order("created_at", {
                    ascending: false
                })
                .limit(5);

            if (error) throw error;

            if (currentPage !== "dashboard") return;

            const clientes = data || [];

            pageContent.innerHTML = `
                <div class="dashboard-intro">
                    <div>
                        <p class="eyebrow">
                            ATLANTIC CITY · ADMINISTRACIÓN
                        </p>

                        <h2>Resumen general</h2>

                        <p style="color:#8290a3;margin-top:7px">
                            Consulta el estado general de tu sistema CRM.
                        </p>
                    </div>

                    <button
                        class="btn btn-primary"
                        id="refreshDashboard"
                    >
                        ↻ Actualizar
                    </button>
                </div>

                <div class="stats-grid" style="
                    display:grid;
                    grid-template-columns:repeat(
                        auto-fit,minmax(190px,1fr)
                    );
                    gap:16px;
                    margin-top:22px;
                ">
                    ${stats.map(stat => `
                        <div class="stat-card">
                            <div class="label">
                                ${escapeHTML(stat[0])}
                            </div>

                            <div class="value">
                                ${stat[1]}
                            </div>

                            <div class="detail">
                                ${escapeHTML(stat[2])}
                            </div>
                        </div>
                    `).join("")}
                </div>

                <div class="panel" style="margin-top:23px">

                    <h3>Últimos clientes registrados</h3>

                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Nombre</th>
                                    <th>Correo</th>
                                    <th>Registro</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${clientes.length
                                    ? clientes.map(c => `
                                        <tr>
                                            <td>
                                                ${escapeHTML(c.id_cliente)}
                                            </td>

                                            <td>
                                                ${escapeHTML(c.nombre)}
                                                ${escapeHTML(c.apellidos)}
                                            </td>

                                            <td>
                                                ${escapeHTML(c.correo || "—")}
                                            </td>

                                            <td>
                                                ${escapeHTML(formatDateTime(c.created_at))}
                                            </td>
                                        </tr>
                                    `).join("")
                                    : `
                                        <tr>
                                            <td colspan="4">
                                                No hay clientes registrados.
                                            </td>
                                        </tr>
                                    `
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

            $("refreshDashboard")
                ?.addEventListener(
                    "click",
                    renderDashboard
                );

        } catch (error) {
            console.error(error);

            if (currentPage === "dashboard") {
                showError(
                    "No se pudo cargar el dashboard",
                    error
                );
            }
        }
    }

    // 6. LISTADO Y BÚSQUEDA

    async function renderModule(page) {

        const config = modules[page];

        if (!config) return;

        pageContent.innerHTML = `
            <div class="loading">
                Cargando ${escapeHTML(config.title)}...
            </div>
        `;

        try {
            const { data, error } = await db
                .from(config.table)
                .select("*")
                .order("created_at", {
                    ascending: false
                });

            if (error) throw error;

            if (currentPage !== page) return;

            const rows = data || [];

            pageContent.innerHTML = `
                <div class="module-toolbar" style="
                    display:flex;
                    justify-content:space-between;
                    align-items:center;
                    gap:12px;
                    flex-wrap:wrap;
                    margin-bottom:18px;
                ">
                    <div>
                        <h2>${escapeHTML(config.title)}</h2>

                        <p id="moduleCount" style="
                            color:#8290a3;
                            margin-top:5px;
                            font-size:11px;
                        ">
                            ${rows.length} registro(s)
                        </p>
                    </div>

                    <div style="
                        display:flex;
                        gap:9px;
                        flex-wrap:wrap;
                    ">

                        ${page === "promocion" ? `
                            <button
                                class="btn btn-light"
                                id="openSegmentation"
                            >
                                Segmentación de clientes
                            </button>
                        ` : ""}

                        <input
                            id="moduleSearch"
                            type="search"
                            placeholder="Buscar..."
                            style="
                                min-width:190px;
                                padding:10px 12px;
                                border:1px solid #e5eaf1;
                                border-radius:8px;
                                outline:none;
                            "
                        >

                        <button
                            class="btn btn-primary"
                            id="newRecord"
                        >
                            + Nuevo registro
                        </button>
                    </div>
                </div>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                ${config.columns.map(column => `
                                    <th>
                                        ${escapeHTML(column[1])}
                                    </th>
                                `).join("")}

                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody id="moduleRows"></tbody>
                    </table>
                </div>
            `;

            function renderRows(searchTerm = "") {

                const term = searchTerm
                    .trim()
                    .toLowerCase();

                const filtered = rows.filter(row =>
                    !term ||
                    config.search.some(field =>
                        String(row[field] ?? "")
                            .toLowerCase()
                            .includes(term)
                    )
                );

                $("moduleCount").textContent =
                    `${filtered.length} registro(s)`;

                $("moduleRows").innerHTML =
                    filtered.length
                    ? filtered.map(row => `
                        <tr>

                            ${config.columns.map(column => `
                                <td>
                                    ${escapeHTML(
                                        displayValue(
                                            column[0],
                                            row[column[0]]
                                        )
                                    )}
                                </td>
                            `).join("")}

                            <td>
                                <div style="
                                    display:flex;
                                    gap:6px;
                                ">
                                    <button
                                        class="btn btn-light edit-record"
                                        data-id="${escapeHTML(row[config.id])}"
                                    >
                                        Editar
                                    </button>

                                    <button
                                        class="btn btn-danger delete-record"
                                        data-id="${escapeHTML(row[config.id])}"
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </td>

                        </tr>
                    `).join("")
                    : `
                        <tr>
                            <td
                                colspan="${config.columns.length + 1}"
                                style="text-align:center;padding:30px"
                            >
                                No se encontraron registros.
                            </td>
                        </tr>
                    `;
            }

            $("moduleSearch")
                ?.addEventListener("input", event => {
                    renderRows(event.target.value);
                });

            $("newRecord")
                ?.addEventListener("click", () => {
                    openForm(page);
                });

            $("openSegmentation")
                ?.addEventListener("click", () => {
                    navigate("segmento");
                });

            $("moduleRows")
                ?.addEventListener("click", event => {

                    const edit = event.target.closest(
                        ".edit-record"
                    );

                    const remove = event.target.closest(
                        ".delete-record"
                    );

                    if (edit) {
                        const record = rows.find(row =>
                            String(row[config.id])
                            === edit.dataset.id
                        );

                        if (record) {
                            openForm(page, record);
                        }
                    }

                    if (remove) {
                        deleteRecord(
                            page,
                            remove.dataset.id
                        );
                    }
                });

            renderRows();

        } catch (error) {
            console.error(error);

            if (currentPage === page) {
                showError(
                    `Error al cargar ${config.title}`,
                    error
                );
            }
        }
    }

    // 7. REGLAS DE DOCUMENTOS

    const DOCUMENT_RULES = {
        DNI: {
            min: 8,
            max: 8,
            pattern: "[0-9]{8}",
            regex: /^[0-9]{8}$/,
            inputMode: "numeric",
            placeholder: "8 dígitos",
            message: "El DNI debe tener exactamente 8 números."
        },

        CE: {
            min: 9,
            max: 12,
            pattern: "[A-Za-z0-9]{9,12}",
            regex: /^[A-Z0-9]{9,12}$/,
            inputMode: "text",
            placeholder: "De 9 a 12 caracteres",
            message: "El carné de extranjería debe tener entre 9 y 12 caracteres alfanuméricos."
        },

        PASAPORTE: {
            min: 6,
            max: 20,
            pattern: "[A-Za-z0-9]{6,20}",
            regex: /^[A-Z0-9]{6,20}$/,
            inputMode: "text",
            placeholder: "De 6 a 20 caracteres",
            message: "El pasaporte debe tener entre 6 y 20 caracteres alfanuméricos."
        }
    };

    function limpiarDocumento(value, tipo) {

        const rule = DOCUMENT_RULES[tipo];

        if (!rule) return "";

        let numero = String(value ?? "");

        if (tipo === "DNI") {
            numero = numero.replace(/[^0-9]/g, "");
        } else {
            numero = numero
                .replace(/[^A-Za-z0-9]/g, "")
                .toUpperCase();
        }

        return numero.slice(0, rule.max);
    }

    function configurarDocumento() {

        const tipo = $("field-tipo_documento");
        const numero = $("field-dni");

        if (!tipo || !numero) return;

        const contador = document.createElement("small");

        contador.id = "document-counter";

        contador.style.cssText = `
            display:block;
            margin-top:6px;
            font-size:11px;
            color:#64748b;
        `;

        numero.insertAdjacentElement(
            "afterend",
            contador
        );

        function actualizarContador() {

            const rule = DOCUMENT_RULES[tipo.value];

            if (!rule) {
                contador.textContent = "";
                return;
            }

            const cantidad = numero.value.length;

            contador.textContent =
                `${cantidad}/${rule.max} caracteres`;

            const valido = rule.regex.test(
                numero.value.toUpperCase()
            );

            contador.style.color = valido
                ? "#15803d"
                : "#64748b";

            numero.setCustomValidity(
                numero.value && !valido
                    ? rule.message
                    : ""
            );
        }

        function actualizarReglas() {

            const rule = DOCUMENT_RULES[tipo.value];

            numero.type = "text";
            numero.autocomplete = "off";
            numero.required = true;

            numero.setCustomValidity("");

            if (!rule) {
                numero.disabled = true;

                numero.placeholder =
                    "Seleccione un tipo de documento";

                contador.textContent = "";

                return;
            }

            numero.disabled = false;
            numero.maxLength = rule.max;
            numero.minLength = rule.min;
            numero.pattern = rule.pattern;
            numero.inputMode = rule.inputMode;
            numero.placeholder = rule.placeholder;
            numero.title = rule.message;

            actualizarContador();
        }

        tipo.addEventListener("change", () => {

            numero.value = "";

            actualizarReglas();

            numero.focus();
        });

        numero.addEventListener("input", () => {

            numero.value = limpiarDocumento(
                numero.value,
                tipo.value
            );

            actualizarContador();
        });

        numero.addEventListener("paste", event => {

            if (!DOCUMENT_RULES[tipo.value]) return;

            event.preventDefault();

            const texto = event.clipboardData
                .getData("text");

            const inicio = numero.selectionStart
                ?? numero.value.length;

            const fin = numero.selectionEnd
                ?? inicio;

            const combinado =
                numero.value.slice(0, inicio) +
                texto +
                numero.value.slice(fin);

            numero.value = limpiarDocumento(
                combinado,
                tipo.value
            );

            actualizarContador();
        });

        actualizarReglas();
    }

    function validarDocumento(payload) {

        const tipo = String(
            payload.tipo_documento || ""
        ).trim().toUpperCase();

        const numero = String(
            payload.dni || ""
        ).trim().toUpperCase();

        const rule = DOCUMENT_RULES[tipo];

        if (!rule) {
            throw new Error(
                "Selecciona un tipo de documento válido."
            );
        }

        if (!rule.regex.test(numero)) {
            throw new Error(rule.message);
        }

        payload.tipo_documento = tipo;
        payload.dni = numero;
    }

    // 8. FORMULARIOS DINÁMICOS

    async function buildField(field, value = "") {

        const required = field.required
            ? "required"
            : "";

        const label = escapeHTML(field.label);
        const name = escapeHTML(field.name);

        const currentValue = value ?? "";

        if (field.type === "relation") {

            const { data, error } = await db
                .from(field.table)
                .select("*")
                .order(field.value);

            if (error) throw error;

            const options = data || [];

            return `
                <div class="form-group">

                    <label for="field-${name}">
                        ${label}
                    </label>

                    <select
                        id="field-${name}"
                        name="${name}"
                        ${required}
                    >
                        <option value="">
                            ${field.nullable
                                ? "Sin asignar"
                                : "Seleccionar..."
                            }
                        </option>

                        ${options.map(row => {

                            const optionValue =
                                row[field.value];

                            const selected =
                                String(currentValue)
                                === String(optionValue);

                            return `
                                <option
                                    value="${escapeHTML(optionValue)}"
                                    ${selected ? "selected" : ""}
                                >
                                    ${escapeHTML(field.text(row))}
                                </option>
                            `;

                        }).join("")}

                    </select>
                </div>
            `;
        }

        if (field.type === "select") {

            return `
                <div class="form-group">

                    <label for="field-${name}">
                        ${label}
                    </label>

                    <select
                        id="field-${name}"
                        name="${name}"
                        ${required}
                    >
                        <option value="">
                            Seleccionar...
                        </option>

                        ${field.options.map(option => `
                            <option
                                value="${escapeHTML(option)}"
                                ${String(currentValue) === option
                                    ? "selected"
                                    : ""
                                }
                            >
                                ${escapeHTML(option)}
                            </option>
                        `).join("")}

                    </select>

                </div>
            `;
        }

        if (field.type === "textarea") {

            return `
                <div class="form-group">

                    <label for="field-${name}">
                        ${label}
                    </label>

                    <textarea
                        id="field-${name}"
                        name="${name}"
                        ${required}
                    >${escapeHTML(currentValue)}</textarea>

                </div>
            `;
        }

        let inputValue = currentValue;

        if (
            field.type === "datetime-local" &&
            currentValue
        ) {
            const date = new Date(currentValue);

            if (!Number.isNaN(date.getTime())) {

                const localDate = new Date(
                    date.getTime() -
                    date.getTimezoneOffset() * 60000
                );

                inputValue = localDate
                    .toISOString()
                    .slice(0, 16);
            }
        }

        return `
            <div class="form-group">

                <label for="field-${name}">
                    ${label}
                </label>

                <input
                    id="field-${name}"
                    name="${name}"
                    type="${escapeHTML(field.type || "text")}"
                    value="${escapeHTML(inputValue)}"
                    ${field.type === "number"
                        ? 'step="any"'
                        : ""
                    }
                    ${required}
                >

            </div>
        `;
    }

    // 9. ABRIR FORMULARIO

    async function openForm(page, record = null) {

        const config = modules[page];

        if (
            !config ||
            !recordDialog ||
            !formFields
        ) return;

        editingRecord = record;

        dialogTitle.textContent = record
            ? `Editar registro: ${config.title}`
            : `Nuevo registro: ${config.title}`;

        formFields.innerHTML = "";

        try {

            const html = await Promise.all(
                config.fields.map(field => {

                    let value = record
                        ? record[field.name]
                        : "";

                    if (
                        page === "cliente" &&
                        field.name === "tipo_documento" &&
                        !value
                    ) {
                        value = "DNI";
                    }

                    return buildField(field, value);
                })
            );

            if (currentPage !== page) return;

            formFields.innerHTML = html.join("");

            // ACTIVAR VALIDACIÓN DE DOCUMENTOS

            if (page === "cliente") {
                configurarDocumento();
            }

            // VALIDAR DNI DE EMPLEADOS

            if (page === "empleado") {

                const dni = $("field-dni");

                if (dni) {
                    dni.maxLength = 8;
                    dni.minLength = 8;
                    dni.inputMode = "numeric";
                    dni.pattern = "[0-9]{8}";
                    dni.placeholder = "8 dígitos";

                    dni.addEventListener("input", () => {
                        dni.value = dni.value
                            .replace(/[^0-9]/g, "")
                            .slice(0, 8);
                    });
                }
            }

            if (
                typeof recordDialog.showModal
                === "function"
            ) {
                recordDialog.showModal();
            } else {
                recordDialog.setAttribute("open", "");
            }

        } catch (error) {

            console.error(
                "Error abriendo formulario:",
                error
            );

            showToast(
                error.message ||
                "No se pudo abrir el formulario.",
                "error"
            );
        }
    }

    // 10. GUARDAR REGISTRO

    recordForm?.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            const page = currentPage;
            const config = modules[page];

            if (!config) return;

            if (!recordForm.reportValidity()) return;

            const record = editingRecord;

            const submitButton =
                recordForm.querySelector(
                    '[type="submit"]'
                );

            if (submitButton) {
                submitButton.disabled = true;
            }

            try {

                const formData =
                    new FormData(recordForm);

                const payload = {};

                for (const field of config.fields) {

                    let value =
                        formData.get(field.name);

                    if (typeof value === "string") {
                        value = value.trim();
                    }

                    if (value === "") {
                        value = null;
                    }

                    if (
                        field.required &&
                        value === null
                    ) {
                        throw new Error(
                            `Completa el campo ${field.label}.`
                        );
                    }

                    if (
                        field.type === "number" &&
                        value !== null
                    ) {
                        value = Number(value);

                        if (!Number.isFinite(value)) {
                            throw new Error(
                                `El campo ${field.label} debe ser numérico.`
                            );
                        }
                    }

                    if (
                        field.type === "datetime-local" &&
                        value
                    ) {
                        value = new Date(value)
                            .toISOString();
                    }

                    payload[field.name] = value;
                }

                // VALIDACIÓN DE CLIENTES

                if (config.table === "cliente") {
                    validarDocumento(payload);
                }

                // VALIDACIÓN DE EMPLEADOS

                if (
                    config.table === "empleado" &&
                    payload.dni &&
                    !/^[0-9]{8}$/.test(payload.dni)
                ) {
                    throw new Error(
                        "El DNI del empleado debe tener 8 números."
                    );
                }

                if (!record) {
                    payload[config.id] =
                        generateId(config.prefix);
                }

                let result;

                if (record) {

                    result = await db
                        .from(config.table)
                        .update(payload)
                        .eq(
                            config.id,
                            record[config.id]
                        );

                } else {

                    result = await db
                        .from(config.table)
                        .insert(payload);
                }

                if (result.error) {
                    throw result.error;
                }

                closeDialog();

                showToast(
                    record
                        ? "Registro actualizado correctamente."
                        : "Registro creado correctamente.",
                    "success"
                );

                if (currentPage === page) {
                    await renderModule(page);
                }

            } catch (error) {

                console.error(
                    "Error guardando registro:",
                    error
                );

                if (error.code === "23505") {

                    showToast(
                        "Ya existe un registro con esos datos.",
                        "error"
                    );

                } else {

                    showToast(
                        error.message ||
                        "No se pudo guardar el registro.",
                        "error"
                    );
                }

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        }
    );

    // 11. ELIMINAR REGISTRO

    async function deleteRecord(page, id) {

        const config = modules[page];

        if (!config) return;

        const confirmed = confirm(
            `¿Seguro que deseas eliminar este registro de ${config.title}?\n\nEsta acción no se puede deshacer.`
        );

        if (!confirmed) return;

        try {

            const { error } = await db
                .from(config.table)
                .delete()
                .eq(config.id, id);

            if (error) throw error;

            showToast(
                "Registro eliminado correctamente.",
                "success"
            );

            if (currentPage === page) {
                await renderModule(page);
            }

        } catch (error) {

            console.error(error);

            showToast(
                "No se pudo eliminar el registro. " +
                error.message,
                "error"
            );
        }
    }

    // 12. CERRAR MODAL

    function closeDialog() {

        if (!recordDialog) return;

        if (
            typeof recordDialog.close
            === "function"
        ) {
            recordDialog.close();
        } else {
            recordDialog.removeAttribute("open");
        }

        recordForm?.reset();

        editingRecord = null;
    }

    $("close-dialog")
        ?.addEventListener(
            "click",
            closeDialog
        );

    $("cancel-dialog")
        ?.addEventListener(
            "click",
            closeDialog
        );

    recordDialog?.addEventListener(
        "click",
        event => {
            if (event.target === recordDialog) {
                closeDialog();
            }
        }
    );

    // 13. SOLICITUDES DE BENEFICIOS

    async function renderRequests() {

        pageContent.innerHTML = `
            <div class="loading">
                Cargando solicitudes de beneficios...
            </div>
        `;

        try {

            const [
                requestsResult,
                clientsResult,
                promotionsResult
            ] = await Promise.all([

                db.from("solicitudes_beneficio")
                    .select(`
                        id_cliente,
                        id_promocion,
                        estado,
                        solicitado_en,
                        actualizado_en
                    `)
                    .order("solicitado_en", {
                        ascending: false
                    }),

                db.from("cliente")
                    .select(`
                        id_cliente,
                        nombre,
                        apellidos,
                        dni,
                        tipo_documento
                    `),

                db.from("promocion")
                    .select(`
                        id_promocion,
                        nombre,
                        descripcion,
                        tipo
                    `)
            ]);

            if (requestsResult.error) {
                throw requestsResult.error;
            }

            if (clientsResult.error) {
                throw clientsResult.error;
            }

            if (promotionsResult.error) {
                throw promotionsResult.error;
            }

            if (currentPage !== "solicitudes") return;

            const rows = requestsResult.data || [];

            const clientsMap = new Map(
                (clientsResult.data || []).map(c => [
                    c.id_cliente,
                    c
                ])
            );

            const promotionsMap = new Map(
                (promotionsResult.data || []).map(p => [
                    p.id_promocion,
                    p
                ])
            );

            pageContent.innerHTML = `
                <div class="panel">

                    <div style="
                        display:flex;
                        justify-content:space-between;
                        align-items:center;
                        flex-wrap:wrap;
                        gap:12px;
                        margin-bottom:18px;
                    ">

                        <div>
                            <h2>
                                Solicitudes de beneficios
                            </h2>

                            <p style="
                                color:#8290a3;
                                margin-top:7px;
                            ">
                                Administra los beneficios de tus clientes.
                            </p>
                        </div>

                        <button
                            class="btn btn-light"
                            id="refreshRequests"
                        >
                            ↻ Actualizar
                        </button>
                    </div>

                    <div style="
                        display:grid;
                        grid-template-columns:repeat(
                            auto-fit,minmax(140px,1fr)
                        );
                        gap:12px;
                        margin-bottom:20px;
                    ">

                        ${[
                            ["Total solicitudes", rows.length],
                            [
                                "Pendientes",
                                rows.filter(r =>
                                    r.estado === "Pendiente"
                                ).length
                            ],
                            [
                                "Aprobadas",
                                rows.filter(r =>
                                    r.estado === "Aprobada"
                                ).length
                            ]
                        ].map(item => `
                            <div class="stat-card">
                                <div class="label">
                                    ${escapeHTML(item[0])}
                                </div>

                                <div class="value">
                                    ${item[1]}
                                </div>
                            </div>
                        `).join("")}

                    </div>

                    <div class="table-container">

                        <table>
                            <thead>
                                <tr>
                                    <th>Cliente</th>
                                    <th>Beneficio solicitado</th>
                                    <th>Estado</th>
                                    <th>Fecha de solicitud</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>

                                ${rows.length
                                    ? rows.map(row => {

                                        const client =
                                            clientsMap.get(
                                                row.id_cliente
                                            );

                                        const promotion =
                                            promotionsMap.get(
                                                row.id_promocion
                                            );

                                        const clientName = client
                                            ? `${client.nombre} ${client.apellidos}`
                                            : "Cliente no encontrado";

                                        const promotionName =
                                            promotion?.nombre ||
                                            "Promoción no encontrada";

                                        return `
                                            <tr>

                                                <td>
                                                    <strong>
                                                        ${escapeHTML(clientName)}
                                                    </strong>

                                                    <br>

                                                    <small style="color:#8290a3">
                                                        Código:
                                                        ${escapeHTML(row.id_cliente)}

                                                        ${client?.dni
                                                            ? ` · ${escapeHTML(client.tipo_documento || "DNI")}: ${escapeHTML(client.dni)}`
                                                            : ""
                                                        }
                                                    </small>
                                                </td>

                                                <td>
                                                    <strong>
                                                        ${escapeHTML(promotionName)}
                                                    </strong>

                                                    <br>

                                                    <small>
                                                        Código:
                                                        ${escapeHTML(row.id_promocion)}
                                                    </small>

                                                    ${promotion?.descripcion
                                                        ? `<br><small>${escapeHTML(promotion.descripcion)}</small>`
                                                        : ""
                                                    }
                                                </td>

                                                <td>
                                                    <span class="badge">
                                                        ${escapeHTML(row.estado)}
                                                    </span>
                                                </td>

                                                <td>
                                                    ${escapeHTML(
                                                        formatDateTime(
                                                            row.solicitado_en
                                                        )
                                                    )}
                                                </td>

                                                <td>

                                                    ${row.estado === "Pendiente"
                                                        ? `
                                                            <div style="
                                                                display:flex;
                                                                gap:7px;
                                                                flex-wrap:wrap;
                                                                align-items:center;
                                                            ">

                                                                <select class="request-status">

                                                                    <option value="Pendiente">
                                                                        Pendiente
                                                                    </option>

                                                                    <option value="Aprobada">
                                                                        Aprobada (+ S/ 100)
                                                                    </option>

                                                                    <option value="Rechazada">
                                                                        Rechazada
                                                                    </option>

                                                                </select>

                                                                <button
                                                                    class="btn btn-primary save-request"
                                                                    data-client="${escapeHTML(row.id_cliente)}"
                                                                    data-promotion="${escapeHTML(row.id_promocion)}"
                                                                >
                                                                    Guardar
                                                                </button>

                                                            </div>
                                                        `
                                                        : `
                                                            <span style="
                                                                color:#8290a3;
                                                                font-size:12px;
                                                            ">
                                                                Solicitud procesada
                                                            </span>
                                                        `
                                                    }

                                                </td>
                                            </tr>
                                        `;

                                    }).join("")
                                    : `
                                        <tr>
                                            <td
                                                colspan="5"
                                                style="text-align:center;padding:30px"
                                            >
                                                No hay solicitudes registradas.
                                            </td>
                                        </tr>
                                    `
                                }

                            </tbody>
                        </table>
                    </div>

                    <p style="
                        margin-top:15px;
                        font-size:12px;
                        color:#8290a3;
                    ">
                        Las solicitudes pendientes pueden ser
                        procesadas mediante las funciones existentes
                        de Supabase.
                    </p>

                </div>
            `;

            $("refreshRequests")
                ?.addEventListener(
                    "click",
                    renderRequests
                );

            pageContent
                .querySelectorAll(".save-request")
                .forEach(button => {

                    button.addEventListener(
                        "click",
                        async () => {

                            const clientId =
                                button.dataset.client;

                            const promotionId =
                                button.dataset.promotion;

                            const select =
                                button.parentElement
                                    .querySelector(
                                        ".request-status"
                                    );

                            const newStatus =
                                select?.value;

                            if (
                                !newStatus ||
                                newStatus === "Pendiente"
                            ) {
                                showToast(
                                    "Selecciona Aprobada o Rechazada.",
                                    "error"
                                );

                                return;
                            }

                            const confirmed = confirm(
                                newStatus === "Aprobada"
                                    ? "¿Aprobar este beneficio y abonar S/ 100?"
                                    : "¿Deseas rechazar esta solicitud?"
                            );

                            if (!confirmed) return;

                            button.disabled = true;
                            button.textContent =
                                "Procesando...";

                            try {

                                if (
                                    newStatus === "Aprobada"
                                ) {

                                    const { error } =
                                        await db.rpc(
                                            "aprobar_beneficio_100",
                                            {
                                                p_id_cliente: clientId,
                                                p_id_promocion: promotionId
                                            }
                                        );

                                    if (error) throw error;

                                    showToast(
                                        "Beneficio aprobado correctamente.",
                                        "success"
                                    );

                                } else {

                                    const { data, error } =
                                        await db
                                            .from(
                                                "solicitudes_beneficio"
                                            )
                                            .update({
                                                estado: "Rechazada",
                                                actualizado_en:
                                                    new Date().toISOString()
                                            })
                                            .eq(
                                                "id_cliente",
                                                clientId
                                            )
                                            .eq(
                                                "id_promocion",
                                                promotionId
                                            )
                                            .eq(
                                                "estado",
                                                "Pendiente"
                                            )
                                            .select();

                                    if (error) throw error;

                                    if (!data?.length) {
                                        throw new Error(
                                            "La solicitud ya fue procesada."
                                        );
                                    }

                                    showToast(
                                        "Solicitud rechazada.",
                                        "success"
                                    );
                                }

                                if (
                                    currentPage === "solicitudes"
                                ) {
                                    await renderRequests();
                                }

                            } catch (error) {

                                console.error(error);

                                showToast(
                                    error.message ||
                                    "No se pudo procesar la solicitud.",
                                    "error"
                                );

                            } finally {

                                button.disabled = false;
                                button.textContent = "Guardar";
                            }
                        }
                    );
                });

        } catch (error) {

            console.error(error);

            if (currentPage === "solicitudes") {

                showError(
                    "No se pudieron cargar las solicitudes",
                    error
                );
            }
        }
    }

    // 14. REPORTES

    async function renderReports() {

        pageContent.innerHTML = `
            <div class="loading">
                Generando reportes...
            </div>
        `;

        try {

            const [
                clients,
                visits,
                promotions,
                incidents,
                employees
            ] = await Promise.all([

                countRows("cliente"),
                countRows("visita"),
                countRows("promocion"),
                countRows("incidencia"),
                countRows("empleado")
            ]);

            const { data, error } = await db
                .from("incidencia")
                .select("estado");

            if (error) throw error;

            if (currentPage !== "reportes") return;

            const pending = (data || []).filter(row =>
                ["pendiente", "en proceso"].includes(
                    String(row.estado).toLowerCase()
                )
            ).length;

            pageContent.innerHTML = `
                <div class="panel">

                    <h2>Reportes generales</h2>

                    <p style="
                        color:#8290a3;
                        margin:7px 0 20px;
                    ">
                        Indicadores generales de la información registrada.
                    </p>

                    <div style="
                        display:grid;
                        grid-template-columns:repeat(
                            auto-fit,minmax(180px,1fr)
                        );
                        gap:15px;
                    ">

                        ${[
                            ["Clientes", clients],
                            ["Visitas", visits],
                            ["Promociones", promotions],
                            ["Empleados", employees],
                            ["Incidencias", incidents],
                            ["Incidencias pendientes", pending]
                        ].map(item => `
                            <div class="stat-card">

                                <div class="label">
                                    ${escapeHTML(item[0])}
                                </div>

                                <div class="value">
                                    ${item[1]}
                                </div>

                            </div>
                        `).join("")}

                    </div>

                    <div style="margin-top:22px">

                        <button
                            class="btn btn-primary"
                            id="printReport"
                        >
                            Imprimir reporte
                        </button>

                    </div>

                </div>
            `;

            $("printReport")
                ?.addEventListener(
                    "click",
                    () => window.print()
                );

        } catch (error) {

            console.error(error);

            if (currentPage === "reportes") {

                showError(
                    "Error generando reportes",
                    error
                );
            }
        }
    }

    // 15. INICIAR CRM

    async function initializeCRM() {

        try {

            const { data, error } =
                await db.auth.getSession();

            if (error) throw error;

            if (!data.session) {

                window.location.replace(
                    "login.html"
                );

                return;
            }

            const { data: admin, error: adminError } =
                await db
                    .from("admin_users")
                    .select("user_id")
                    .eq(
                        "user_id",
                        data.session.user.id
                    )
                    .maybeSingle();

            if (adminError || !admin) {

                await db.auth.signOut();

                window.location.replace(
                    "login.html"
                );

                return;
            }

            const emailElement = $("userEmail");

            if (emailElement) {

                emailElement.textContent =
                    data.session.user.email ||
                    "Administrador";
            }

            await navigate("dashboard");

        } catch (error) {

            console.error(
                "Error iniciando CRM:",
                error
            );

            showError(
                "No se pudo iniciar el CRM",
                error
            );
        }
    }

    // 16. CERRAR SESIÓN

    $("logoutButton")
        ?.addEventListener(
            "click",
            async () => {

                const confirmed = confirm(
                    "¿Deseas cerrar sesión?"
                );

                if (!confirmed) return;

                const { error } =
                    await db.auth.signOut();

                if (error) {

                    showToast(
                        "No se pudo cerrar la sesión: " +
                        error.message,
                        "error"
                    );

                    return;
                }

                window.location.replace(
                    "login.html"
                );
            }
        );

    // INICIALIZACIÓN

    initializeCRM();

})();