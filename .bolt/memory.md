# Project memory

## Product intent & audience

- ReUsApp V3: marketplace B2B peruano de reventa de excedentes/mermas por rubro (cuero/calzado, agro, etc.), conectando vendedores (talleres, fundos, agroexportadoras) y compradores.
- Audiencia: negocios locales en Perú; precios en soles (S/). Ejemplos por rubro con fotos en el inicio.
- Categoría "Agro y cosecha" con etiqueta "disponible hasta" es parte del catálogo base a preservar entre versiones.
- Prototipo/demo funcional académico: debe poder demostrarse en vivo sin backend real ni registro.

## Brand personality & voice

- Tono práctico y confiable, enfocado en transparencia de costos y certeza de cobro/pago.
- Español (Perú); términos locales: jabas, sacos, fundo, taller, descarte, retazos.

## Visual design & UX direction

- Estética heredada de V2 — mantenerla al iterar (Tailwind + lucide-react icons, JSX, hooks).
- Fichas de producto sin acordeones: calidad, unidad, lote mínimo, disponibilidad, ubicación y flecha de flete siempre visibles.
- Evitar bloques vacíos: ocultar reseñas si no existen; inicio/mercado y "Mis Pedidos" nunca vacíos en demo (publicaciones y pedidos precargados con foto, vendedor y fecha estimada).
- Selector de cantidad para compras parciales (desde lote mínimo hasta lote total).
- Botón flotante verde persistente de WhatsApp ("Ayuda y Publicación Asistida"); botones contextuales en ficha y pedidos con código de pedido prellenado.
- Pestañas interactivas "Vista Vendedor (Demo en vivo)" / "Vista Comprador (Demo en vivo)" en encabezado e inicio; casos: retazos de cuero por kg (taller) y descarte de sandía por jabas (fundo).
- Etiqueta discreta "Modo Demo" en barra superior y menú móvil.
- Stepper de seguimiento: horizontal en escritorio / vertical en móvil, 4 estados con íconos y colores llamativos; debajo, tarjeta de actualizaciones (hora, estado, ubicación/nota) e insignia de comprobante ("Boleta SUNAT adjuntada por el vendedor").

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react; alias `@/` (ver `.bolt/prompt`).
- Comisión escalonada: 8% / 6% / 4% / 3% según monto (reemplaza comisión plana).
- Compras parciales permitidas (lote mínimo → lote total).
- Verificación con insignias "Vendedor/Comprador Verificado" (RUC/DNI); publicación con checklist de calidad, fotos reales, unidades por rubro (kg, sacos, planchas, metros, jabas) y opción recurrente.
- Desglose obligatorio en ficha/pago/pedido: Subtotal + Flete compartido estimado = Total final.
- "Certeza de cobro y comprobante": pago en custodia, fecha de depósito, comprobante descargable; cálculo previo "Recibirás S/ X" visible para ambos roles.
- Rastreador tipo Olva en "Mi pedido": 5 hitos con código de seguimiento — Pago asegurado → Verificación y recojo → En tránsito → Entregado y conformidad → Fondos liberados.
- WhatsApp como canal principal de asistencia/publicación/notificaciones (mensaje prellenado).
- Modo Demo sin registro: usuario demo precargado por defecto; ningún flujo principal exige login. Sin conexión a base de datos la app arranca igual y entra en Modo Demo; registro real sin conexión muestra invitación al Modo Demo en vez de error técnico.
- Tras confirmar compra en demo: redirección directa a Seguimiento.
- Seguimiento interactivo: botón "Simular avance de estado" (pasos 1→4 en tiempo real, sin BD) y selector Vista Vendedor/Comprador.
- Cumplimiento SUNAT: checkbox obligatorio del vendedor al publicar; recuadro informativo al comprador; selector Boleta (DNI) / Factura (RUC) en checkout; nota legal en footer.
- La conexión a la base de datos es opcional en arranque (protección implementada tras un bug de pantalla en blanco por credenciales no disponibles en el entorno de vista previa); publicar en demo simula éxito, comprar registra pedido demo y lleva a Seguimiento.
- Número de WhatsApp de asistencia es placeholder de demo; pendiente el número real del cliente.
- No modificar la paleta de colores ni eliminar secciones existentes al integrar funciones nuevas.

## Open questions & assumptions

- Número real de WhatsApp para asistencia/avisos aún no proporcionado.
- Hitos del rastreador, pedidos/publicaciones demo y comprobantes son simulados; sin backend real de pagos/logística confirmado.
- Porcentajes y umbrales de la comisión escalonada son propuesta inicial; validar con negocio.
- Autenticación demo simulada localmente; comportamiento real de sesión/backend y provisión de credenciales de BD pendiente de definir.