(function () {
    "use strict";

    const db = window.supabaseClient;

    const segmentos = [
        {
            id: "S003",
            nombre: "Nuevo",
            criterio: "Menos de 3 meses",
            promocion: "P001",
            color: "#2563eb",
            icono: "👤"
        },
        {
            id: "S002",
            nombre: "Frecuente",
            criterio: "Desde 3 meses",
            promocion: "P004",
            color: "#15803d",
            icono: "👥"
        },
        {
            id: "S005",
            nombre: "Leal",
            criterio: "Desde 6 meses",
            promocion: "P005",
            color: "#9333ea",
            icono: "🏅"
        },
        {
            id: "S001",
            nombre: "VIP",
            criterio: "Desde 12 meses",
            promocion: "P006",
            color: "#b58a32",
            icono: "👑"
        },
        {
            id: "S004",
            nombre: "VIP Oro",
            criterio: "Desde 24 meses",
            promocion: "P006",
            color: "#c99725",
            icono: "💎"
        }
    ];

    function escapar(valor) {
        return String(valor ?? "").replace(
            /[&<>"']/g,
            caracter => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[caracter]
        );
    }

    async function mostrarSegmentacion() {

        const contenido =
            document.getElementById("page-content");

        if (!contenido) return;

        document.getElementById("page-title")
            .textContent = "Segmentación de clientes";

        document.getElementById("crumb")
            .textContent = "PROMOCIONES / SEGMENTACIÓN";

        contenido.setAttribute("aria-busy", "true");

        contenido.innerHTML = `
            <div class="loading">
                Cargando segmentación de clientes...
            </div>
        `;

        try {

            const { data: autorizado, error: errorAdmin } =
                await db.rpc("ac_admin_segmentacion");

            if (errorAdmin || autorizado !== true) {
                throw new Error(
                    "No tienes permisos de administrador."
                );
            }

            const { data, error } = await db
                .from("vista_segmentacion_clientes")
                .select("*")
                .order("id_cliente");

            if (error) throw error;

            const clientes = data || [];

            let filtro = "Todos";
            let busqueda = "";

            contenido.innerHTML = `
                <section class="seg-module">

                    <div class="seg-header">

                        <div>
                            <span class="seg-eyebrow">
                                ATLANTIC CITY · CRM
                            </span>

                            <h2>
                                Segmentación de clientes
                            </h2>

                            <p>
                                Clasificación automática
                                por antigüedad.
                            </p>
                        </div>

                        <button
                            type="button"
                            id="seg-refresh"
                            class="btn btn-light"
                        >
                            Actualizar
                        </button>

                    </div>

                    <div class="seg-cards">

                        <button
                            type="button"
                            class="seg-card"
                            data-segmento="Todos"
                            style="--seg-color:#142b49"
                        >
                            <span>👥</span>
                            <small>Total de clientes</small>
                            <strong>
                                ${clientes.length}
                            </strong>
                        </button>

                        ${segmentos.map(s => {

                            const cantidad = clientes.filter(
                                c => c.id_segmento === s.id
                            ).length;

                            return `
                                <button
                                    type="button"
                                    class="seg-card"
                                    data-segmento="${s.id}"
                                    style="--seg-color:${s.color}"
                                >
                                    <span>${s.icono}</span>
                                    <small>${s.nombre}</small>
                                    <strong>${cantidad}</strong>
                                    <small>${s.criterio}</small>
                                </button>
                            `;

                        }).join("")}

                    </div>

                    <div class="seg-panel">

                        <h3>
                            Distribución de clientes
                        </h3>

                        ${segmentos.map(s => {

                            const cantidad = clientes.filter(
                                c => c.id_segmento === s.id
                            ).length;

                            const porcentaje = clientes.length
                                ? cantidad / clientes.length * 100
                                : 0;

                            return `
                                <div class="seg-chart-row">

                                    <span>${s.nombre}</span>

                                    <div class="seg-chart-track">

                                        <div
                                            class="seg-chart-bar"
                                            style="
                                                width:${porcentaje}%;
                                                background:${s.color};
                                            "
                                        ></div>

                                    </div>

                                    <strong>
                                        ${cantidad}
                                        (${porcentaje.toFixed(1)}%)
                                    </strong>

                                </div>
                            `;

                        }).join("")}

                    </div>

                    <div class="seg-panel">

                        <h3>Clientes segmentados</h3>

                        <div class="seg-filters">

                            <input
                                type="search"
                                id="seg-search"
                                placeholder="Buscar cliente..."
                            >

                            <select id="seg-filter">

                                <option value="Todos">
                                    Todos los segmentos
                                </option>

                                ${segmentos.map(s => `
                                    <option value="${s.id}">
                                        ${s.nombre}
                                    </option>
                                `).join("")}

                            </select>

                        </div>

                        <div class="seg-table-wrap">

                            <table class="seg-table">

                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Cliente</th>
                                        <th>Antigüedad</th>
                                        <th>Segmento</th>
                                        <th>Promoción asociada</th>
                                    </tr>
                                </thead>

                                <tbody id="seg-table-body">
                                </tbody>

                            </table>

                        </div>

                        <p id="seg-result-count"></p>

                    </div>

                    <div class="seg-panel">

                        <h3>
                            Relación de segmentos y promociones
                        </h3>

                        <div class="seg-table-wrap">

                            <table class="seg-table">

                                <thead>
                                    <tr>
                                        <th>Segmento</th>
                                        <th>Criterio</th>
                                        <th>Promoción</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    ${segmentos.map(s => `
                                        <tr>
                                            <td>${s.nombre}</td>
                                            <td>${s.criterio}</td>
                                            <td>${s.promocion}</td>
                                        </tr>
                                    `).join("")}

                                </tbody>

                            </table>

                        </div>

                        <p>
                            La promoción asociada no implica
                            que esté disponible para reclamar.
                            Se mantienen las condiciones
                            originales de cada beneficio.
                        </p>

                    </div>

                </section>
            `;

            function actualizarTabla() {

                const resultado = clientes.filter(c => {

                    const texto = `
                        ${c.id_cliente}
                        ${c.nombre}
                        ${c.apellidos}
                        ${c.segmento}
                    `.toLowerCase();

                    const coincideSegmento =
                        filtro === "Todos" ||
                        c.id_segmento === filtro;

                    return coincideSegmento &&
                        texto.includes(busqueda);

                });

                const tbody = document.getElementById(
                    "seg-table-body"
                );

                tbody.innerHTML = resultado.length
                    ? resultado.map(c => {

                        const segmento = segmentos.find(
                            s => s.id === c.id_segmento
                        );

                        return `
                            <tr>

                                <td>
                                    ${escapar(c.id_cliente)}
                                </td>

                                <td>
                                    ${escapar(c.nombre)}
                                    ${escapar(c.apellidos)}
                                </td>

                                <td>
                                    ${escapar(c.dias_antiguedad)}
                                    días
                                </td>

                                <td>
                                    <span
                                        class="seg-badge"
                                        style="
                                            color:${segmento?.color || "#64748b"};
                                        "
                                    >
                                        ${escapar(c.segmento)}
                                    </span>
                                </td>

                                <td>
                                    ${escapar(c.id_promocion || "—")}
                                </td>

                            </tr>
                        `;

                    }).join("")
                    : `
                        <tr>
                            <td colspan="5">
                                No se encontraron clientes.
                            </td>
                        </tr>
                    `;

                document.getElementById(
                    "seg-result-count"
                ).textContent =
                    `${resultado.length} clientes encontrados`;

                contenido.querySelectorAll(
                    "[data-segmento]"
                ).forEach(card => {

                    card.classList.toggle(
                        "selected",
                        card.dataset.segmento === filtro
                    );

                });
            }

            document.getElementById("seg-search")
                .addEventListener("input", event => {

                    busqueda = event.target.value
                        .trim()
                        .toLowerCase();

                    actualizarTabla();

                });

            document.getElementById("seg-filter")
                .addEventListener("change", event => {

                    filtro = event.target.value;

                    actualizarTabla();

                });

            contenido.querySelectorAll(
                "[data-segmento]"
            ).forEach(card => {

                card.addEventListener("click", () => {

                    filtro = card.dataset.segmento;

                    document.getElementById(
                        "seg-filter"
                    ).value = filtro;

                    actualizarTabla();

                });

            });

            document.getElementById("seg-refresh")
                .addEventListener(
                    "click",
                    mostrarSegmentacion
                );

            actualizarTabla();

        } catch (error) {

            console.error(
                "Error de segmentación:",
                error
            );

            contenido.innerHTML = `
                <div class="seg-panel">
                    <h3>Error al cargar la segmentación</h3>
                    <p>${escapar(error.message)}</p>
                </div>
            `;

        } finally {

            contenido.setAttribute(
                "aria-busy",
                "false"
            );

        }

    }

    window.mostrarSegmentacion =
        mostrarSegmentacion;

})();