# Project memory

## Product intent & audience

- ReUsApp V3: marketplace B2B peruano de reventa de excedentes/mermas por rubro (cuero/calzado, agro, etc.), conectando vendedores (talleres, fundos, agroexportadoras) y compradores.
- Audiencia: negocios locales en Perú; precios en soles (S/). Ejemplos por rubro con fotos en el inicio.
- Categoría "Agro y cosecha" con etiqueta "disponible hasta" es parte del catálogo base a preservar entre versiones.
- Se presenta también como prototipo/demo funcional académico: debe poder demostrarse en vivo sin backend real ni registro.

## Brand personality & voice

- Tono práctico y confiable, enfocado en transparencia de costos y certeza de cobro/pago.
- Español (Perú); términos locales: jabas, sacos, fundo, taller, descarte, retazos.

## Visual design & UX direction

- Estética heredada de V2 — mantenerla al iterar (Tailwind + lucide-react icons, JSX, hooks).
- Fichas de producto sin acordeones: calidad, unidad, lote mínimo, disponibilidad, ubicación y flecha de flete siempre visibles (anti-fricción, sin contenido plegado).
- Evitar bloques vacíos: ocultar reseñas si no existen; pantalla de pedidos nunca vacía en demo (pedidos precargados con foto, vendedor y fecha estimada).
- Selector de cantidad para compras parciales (desde lote mínimo hasta lote total).
- Botón flotante verde persistente de WhatsApp ("Ayuda y Publicación Asistida"); botones contextuales en ficha y pedidos con código de pedido prellenado.
- Pestañas interactivas "Vista Vendedor (Demo en vivo)" / "Vista Comprador (Demo en vivo)" en encabezado e inicio, con casos: retazos de cuero por kg (taller) y descarte de sandía por jabas (fundo).
- Etiqueta discreta "Modo Demo" en la barra superior (y menú móvil) para indicar prototipo al evaluador.
- Stepper de seguimiento: barra horizontal en escritorio / vertical en móvil, 4 estados con íconos y colores llamativos; debajo, tarjeta de detalle de actualizaciones (hora, estado, ubicación/nota) e insignia de comprobante ("Boleta SUNAT adjuntada por el vendedor").

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react; alias `@/` para imports (ver `.bolt/prompt`).
- Comisión escalonada por volumen reemplaza comisión plana: 8% / 6% / 4% / 3% según monto.
- Compras parciales permitidas (lote mínimo → lote total); eliminada la compra obligatoria de lote completo.
- Verificación: insignias "Vendedor/Comprador Verificado" (validación RUC/DNI, taller/empresa); publicación con checklist de calidad, fotos reales obligatorias, unidades por rubro (kg, sacos, planchas, metros, jabas) y opción de publicación recurrente.
- Desglose obligatorio en ficha/pago/pedido: Subtotal + Flete compartido estimado = Total final.
- Tarjeta "Certeza de cobro y comprobante": pago en custodia, fecha de depósito programada/realizada, comprobante descargable (boleta/factura/constancia).
- Cálculo previo "Recibirás S/ X" antes de confirmar (visible para ambos roles).
- Rastreador tipo Olva Courier en "Mi pedido": 5 hitos con código de seguimiento y fecha/hora — Pago asegurado → Verificación y recojo → En tránsito → Entregado y conformidad → Fondos liberados.
- WhatsApp es el canal principal de asistencia, publicación asistida y notificaciones (enlaces con mensaje prellenado).
- Modo Demo sin registro: usuario demo precargado autenticado por defecto; botones visibles "Probar en Modo Demo (Sin registro)" en inicio, venta y login; ningún flujo principal (navegar, comprar, publicar, ver pedidos) exige login ni redirige a autenticación.
- Tras confirmar compra en demo, redirección directa a pantalla de Seguimiento.
- Pedidos demo precargados (ej. #REU-1042, #REU-1039) con foto, vendedor y fecha estimada para la vista "Mis Pedidos"; usuarios con cuenta real siguen leyendo su fuente real.
- Seguimiento interactivo para demo en vivo: botón "Simular avance de estado" (pasos 1→4 en tiempo real, sin recarga ni BD) y selector Vista Vendedor/Comprador.
- Cumplimiento SUNAT integrado: checkbox obligatorio del vendedor al publicar (asume responsabilidad de emitir boleta/factura); recuadro informativo al comprador (plataforma intermediaria, vendedor emite comprobante); selector opcional Boleta (DNI) / Factura (RUC) en checkout; nota legal en footer/términos.
- Número de WhatsApp de asistencia es placeholder de demo; pendiente el número real del cliente.
- No modificar la paleta de colores ni eliminar secciones existentes al integrar funciones nuevas.

## Open questions & assumptions

- Número real de WhatsApp para asistencia/avisos aún no proporcionado.
- Los hitos del rastreador, pedidos demo y comprobantes son simulados; sin backend real de pagos/logística confirmado.
- Porcentajes y umbrales exactos de la comisión escalonada son propuesta inicial (8/6/4/3%); validar con negocio.
- El flujo demo simula autenticación local; comportamiento real de sesión/backend pendiente de definir.