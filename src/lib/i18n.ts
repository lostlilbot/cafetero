/**
 * i18n — lightweight translation dictionary for Cafetero (ES default, EN facility).
 * Keys are referenced throughout the UI.
 */
import type { Lang } from "./types";

type Dict = Record<string, [string, string]>; // [es, en]

const D: Dict = {
  app_name: ["Cafetero", "Cafetero"],
  tagline: [
    "Café de especialidad · Siguatepeque",
    "Specialty coffee · Siguatepeque",
  ],
  client: ["Cliente", "Client"],
  staff: ["Personal", "Staff"],
  menu: ["Menú", "Menu"],
  order: ["Ordenar", "Order"],
  cart: ["Carrito", "Cart"],
  checkout: ["Pagar / Enviar", "Checkout"],
  scheduling: ["Programar recogida", "Schedule pickup"],
  immediate: ["Ahora", "Now"],
  scheduled: ["Programado", "Scheduled"],
  pickup_time: ["Hora de recogida", "Pickup time"],
  comments: ["Comentarios adicionales", "Additional comments"],
  comments_ph: [
    "Alérgenos, temperatura, instrucciones especiales…",
    "Allergens, temperature, special instructions…",
  ],
  name: ["Tu nombre", "Your name"],
  phone: ["Tu teléfono", "Your phone"],
  submit_order: ["Enviar pedido", "Submit order"],
  ticket: ["Ticket", "Ticket"],
  status: ["Estado", "Status"],
  track_order: ["Seguir pedido", "Track order"],
  chat: ["Chat con barista", "Chat with barista"],
  send: ["Enviar", "Send"],
  type_msg: ["Escribe un mensaje…", "Type a message…"],
  guest: ["Invitado", "Guest"],
  join: ["Crear cuenta", "Join"],
  login: ["Iniciar sesión", "Log in"],
  logout: ["Salir", "Log out"],
  staff_login: ["Acceso personal (Gmail)", "Staff login (Gmail)"],
  dashboard: ["Panel de barista", "Barista dashboard"],
  pending: ["Pendiente", "Pending"],
  accepted: ["Aceptado", "Accepted"],
  preparing: ["Preparando", "Preparing"],
  ready: ["Listo", "Ready"],
  completed: ["Completado", "Completed"],
  cancelled: ["Cancelado", "Cancelled"],
  incoming: ["Entrantes", "Incoming"],
  in_prep: ["En preparación", "In preparation"],
  for_pickup: ["Para recoger", "For pickup"],
  done: ["Terminados", "Done"],
  ready_action: ["Marcar listo", "Mark ready"],
  accept: ["Aceptar", "Accept"],
  start_prep: ["Preparar", "Start prep"],
  complete: ["Completar", "Complete"],
  cancel: ["Cancelar", "Cancel"],
  total: ["Total", "Total"],
  add: ["Agregar", "Add"],
  remove: ["Quitar", "Remove"],
  customize: ["Personalizar", "Customize"],
  empty_cart: ["Tu carrito está vacío", "Your cart is empty"],
  reminder: ["Recordatorio de recogida", "Pickup reminder"],
  alert_msg: [
    "¡Pedido programado listo para preparar!",
    "Scheduled order ready to prep!",
  ],
  lang_toggle: ["EN", "ES"],
  address: ["Blvd. Morazán, Siguatepeque, Honduras", "Blvd. Morazan, Siguatepeque, Honduras"],
  hours: ["Lun–Sáb 7:30–17:00", "Mon–Sat 7:30–17:00"],
  phone_label: ["Tel: +504 2773-0000", "Tel: +504 2773-0000"],
  admin_panel: ["Administración del menú", "Menu administration"],
  add_item: ["Agregar producto", "Add item"],
  edit_item: ["Editar producto", "Edit item"],
  save: ["Guardar", "Save"],
  delete: ["Eliminar", "Delete"],
  price_hnl: ["Precio (L)", "Price (L)"],
  available: ["Disponible", "Available"],
  category: ["Categoría", "Category"],
  item_name: ["Nombre", "Name"],
  description: ["Descripción", "Description"],
  new_order_title: ["¡Pedido recibido!", "Order received!"],
  new_order_body: [
    "Tu ticket es",
    "Your ticket is",
  ],
  order_ready_title: ["¡Tu pedido está listo!", "Your order is ready!"],
  order_ready_body: [
    "Pasa a recogerlo con tu ticket",
    "Pick it up with your ticket",
  ],
  unread: ["nuevo", "new"],
  no_messages: ["Sin mensajes aún", "No messages yet"],
  welcome: ["Bienvenido a Cafetero", "Welcome to Cafetero"],
  loading: ["Cargando…", "Loading…"],
  search: ["Buscar", "Search"],
  filter_category: ["Categoría", "Category"],
  all: ["Todos", "All"],
  mark_read: ["Marcar leído", "Mark read"],
  notify_on: ["Notificaciones activadas", "Notifications on"],
};

export function tr(key: string, lang: Lang): string {
  const v = D[key];
  if (!v) return key;
  return v[lang === "es" ? 0 : 1];
}

export const LANG_LABEL: Record<Lang, string> = { es: "ES", en: "EN" };
