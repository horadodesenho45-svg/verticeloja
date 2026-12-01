// Símbolos vetoriais redesenhados usando as gravações mobile como referência.
DocumentShopIcons()

function DocumentShopIcons() {
  document.querySelector("#shopIcons defs").innerHTML = `
<symbol id="shop-icon-back" viewBox="0 0 24 24"><path d="M14.75 5.25 8 12l6.75 6.75"/></symbol>
  <symbol id="shop-icon-right" viewBox="0 0 24 24"><path d="m9.25 5.75 6.25 6.25-6.25 6.25"/></symbol>
  <symbol id="shop-icon-search" viewBox="0 0 24 24"><circle cx="10.65" cy="10.65" r="6.65"/><path d="m15.55 15.55 4.45 4.45"/></symbol>
  <symbol id="shop-icon-share" viewBox="0 0 24 24"><path d="M13.2 4.2v4.25c-5.55.2-9.05 3.6-10 9.6 2.75-2.65 5.6-4.35 10-4.35v4.5l8.15-7z"/></symbol>
  <symbol id="shop-icon-cart" viewBox="0 0 24 24"><path d="M2 3.25h2.6L7.1 14a1.7 1.7 0 0 0 1.65 1.35h8.7A1.7 1.7 0 0 0 19.1 14l1.7-7.45H5.4"/><circle cx="8.85" cy="19.6" r="1.3" fill="currentColor" stroke="none"/><circle cx="17.5" cy="19.6" r="1.3" fill="currentColor" stroke="none"/></symbol>
  <symbol id="shop-icon-cart-add" viewBox="0 0 24 24"><path d="M2 3.5h2.5L7 14a1.7 1.7 0 0 0 1.65 1.35h8.6A1.7 1.7 0 0 0 18.9 14l.85-3.75M5.4 7h4.4m5.35-3.15v6.3M12 7h6.3"/><circle cx="8.85" cy="19.6" r="1.3" fill="currentColor" stroke="none"/><circle cx="17.5" cy="19.6" r="1.3" fill="currentColor" stroke="none"/></symbol>
  <symbol id="shop-icon-more" viewBox="0 0 24 24"><g fill="currentColor" stroke="none"><circle cx="5.5" cy="12" r="1.55"/><circle cx="12" cy="12" r="1.55"/><circle cx="18.5" cy="12" r="1.55"/></g></symbol>
  <symbol id="shop-icon-bolt" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M11 2.75h6.6c.45 0 .65.5.4.85l-4.15 6.05h4.55c.52 0 .72.58.4.95L10.2 21c-.36.48-1.1.15-.92-.41l1.7-6.54H6.2c-.48 0-.7-.48-.47-.87l4.8-10.14c.08-.18.27-.29.47-.29Z"/></symbol>
  <symbol id="shop-icon-card" viewBox="0 0 24 24"><rect x="2.8" y="5.5" width="18.4" height="13" rx="2.2"/><path d="M3 10h18M6 14h4"/></symbol>
  <symbol id="shop-icon-installments" viewBox="0 0 24 24"><path d="M12 18H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 5h16a1.5 1.5 0 0 1 1.5 1.5V11M3 9h18"/><circle cx="17.5" cy="16.5" r="4.1"/><path d="M17.5 14.2v2.4l1.4 1"/></symbol>
  <symbol id="shop-icon-ticket" viewBox="0 0 24 24"><path d="M4.1 6.2h15.8c.85 0 1.55.7 1.55 1.55V10a2 2 0 0 0 0 4v2.25c0 .85-.7 1.55-1.55 1.55H4.1c-.85 0-1.55-.7-1.55-1.55V14a2 2 0 0 0 0-4V7.75c0-.85.7-1.55 1.55-1.55Z"/><path d="M14.25 8.4v.75m0 2.45v.75m0 2.45v.75"/></symbol>
  <symbol id="shop-icon-ticket-tag" viewBox="0 0 24 24"><g transform="rotate(-40 12 12)"><path d="M4.1 6.2h15.8c.85 0 1.55.7 1.55 1.55V10a2 2 0 0 0 0 4v2.25c0 .85-.7 1.55-1.55 1.55H4.1c-.85 0-1.55-.7-1.55-1.55V14a2 2 0 0 0 0-4V7.75c0-.85.7-1.55 1.55-1.55Z"/><path d="M14.25 8.4v.75m0 2.45v.75m0 2.45v.75"/></g></symbol>
  <symbol id="shop-icon-truck" viewBox="0 0 24 24"><path d="M3.25 6.45h10.8v10.4h-4m4 0h2.15m4.25 0h.9v-4.7l-3-3.1h-4.3M3.25 15.1v1.75h2.2m-3.05-6h5.35M1.5 13.1h4.2"/><circle cx="7.65" cy="17.1" r="2.15"/><circle cx="18.35" cy="17.1" r="2.15"/></symbol>
  <symbol id="shop-icon-grid" viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6" rx=".5"/><rect x="14" y="4" width="6" height="6" rx=".5"/><rect x="4" y="14" width="6" height="6" rx=".5"/><rect x="14" y="14" width="6" height="6" rx=".5"/></symbol>
  <symbol id="shop-icon-shield" viewBox="0 0 24 24"><path d="m12 3.4 7.15 2.85v5.15c0 4.35-2.9 7.85-7.15 9.15-4.25-1.3-7.15-4.8-7.15-9.15V6.25z"/><path d="m8.55 12.1 2.3 2.3 4.45-4.55"/></symbol>
  <symbol id="shop-icon-check" viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></symbol>
  <symbol id="shop-icon-store" viewBox="0 0 24 24"><path d="M4.8 12.9v6.5c0 .55.4 1 1 1h12.4c.55 0 1-.45 1-1v-6.5M3 9.4l2.2-4.1c.25-.45.7-.7 1.2-.7h11.2c.5 0 .95.25 1.2.7l2.2 4.1v1.45a2.55 2.55 0 0 1-5.05.5 4.65 4.65 0 0 1-7.9 0A2.55 2.55 0 0 1 3 10.85Zm3.45-4.8h11.1M8.1 16.45h7.8"/></symbol>
  <symbol id="shop-icon-chat" viewBox="0 0 24 24"><path d="M21 10.9c0 4.5-3.95 7.95-9 7.95-.85 0-1.65-.1-2.45-.3l-4 1.9.65-3.55A7.6 7.6 0 0 1 3 10.9c0-4.55 4-8 9-8s9 3.45 9 8Z"/></symbol>
  <symbol id="shop-icon-star" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M11.23 3.57c.32-.67 1.22-.67 1.54 0l2.31 4.8 5.3.75c.73.11 1.01 1 .49 1.51l-3.81 3.71.89 5.26c.13.72-.63 1.27-1.27.93L12 18.06l-4.68 2.47c-.64.34-1.4-.21-1.27-.93l.89-5.26-3.81-3.71c-.52-.51-.24-1.4.49-1.51l5.3-.75z"/></symbol>
  <symbol id="shop-icon-avatar" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="currentColor" stroke="none"/><circle cx="12" cy="9" r="3.6" fill="#f7f7f7" stroke="none"/><path d="M5.5 19.2a6.7 6.7 0 0 1 13 0 10 10 0 0 1-13 0" fill="#f7f7f7" stroke="none"/></symbol>
  <symbol id="shop-icon-camera" viewBox="0 0 24 24"><path d="M4.15 7.25h3.1L8.7 5h6.6l1.45 2.25h3.1c.8 0 1.45.65 1.45 1.45v8.85c0 .8-.65 1.45-1.45 1.45H4.15c-.8 0-1.45-.65-1.45-1.45V8.7c0-.8.65-1.45 1.45-1.45Z"/><circle cx="12" cy="12.85" r="3.3"/></symbol>
  <symbol id="shop-icon-bookmark" viewBox="0 0 24 24"><path d="M6.5 4.15h11c.6 0 1.1.45 1.1 1.05v15.1L12 15.95 5.4 20.3V5.2c0-.6.5-1.05 1.1-1.05Z"/></symbol>
  <symbol id="shop-icon-info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.15"/><path d="M12 11.15v4.55"/><circle cx="12" cy="8.35" r="1" fill="currentColor" stroke="none"/></symbol>
  <symbol id="shop-icon-pin" viewBox="0 0 24 24"><path d="M19 9.2c0 5.2-7 11.2-7 11.2S5 14.4 5 9.2a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9.2" r="2.3"/></symbol>
  <symbol id="shop-icon-pix" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="m2 10 3-3 3.6 3.5a4.8 4.8 0 0 0 6.8 0L19 7l3 3a2.8 2.8 0 0 1 0 4l-3 3-3.6-3.5a4.8 4.8 0 0 0-6.8 0L5 17l-3-3a2.8 2.8 0 0 1 0-4Zm4.2-4.2 3.7-3.7a3 3 0 0 1 4.2 0l3.7 3.7-3.6 3.5a3.1 3.1 0 0 1-4.4 0Zm0 12.4 3.6-3.5a3.1 3.1 0 0 1 4.4 0l3.6 3.5-3.7 3.7a3 3 0 0 1-4.2 0Z"/></symbol>
  <symbol id="shop-icon-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
  <symbol id="shop-icon-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
  <symbol id="shop-icon-close" viewBox="0 0 24 24"><path d="m6.25 6.25 11.5 11.5m0-11.5-11.5 11.5"/></symbol>
  `
}
