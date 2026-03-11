// ════════════════════════════════════════════════
//  ROSE BOUTIQUE — checkout.js
//  Formulario de pago simulado · validación · confirmación
// ════════════════════════════════════════════════

// ── Recuperar carrito desde sessionStorage (pasado desde index) ──
let carrito = [];
try {
  const raw = sessionStorage.getItem('rb_carrito');
  if (raw) carrito = JSON.parse(raw);
} catch(e) { carrito = []; }

// Si no hay carrito, redirigir
if (carrito.length === 0) {
  // Mostrar el resumen vacío pero no redirigir (puede estar en preview)
}

// ── Renderizar resumen lateral ──
function renderizarResumen() {
  const itemsEl    = document.getElementById('summaryItems');
  const subEl      = document.getElementById('summarySubtotal');
  const totalEl    = document.getElementById('summaryTotal');

  itemsEl.innerHTML = '';

  if (carrito.length === 0) {
    itemsEl.innerHTML = '<p style="font-size:.82rem;color:var(--text-light);padding:8px 0">Tu carrito está vacío.</p>';
  }

  let subtotal = 0;
  carrito.forEach(({ producto, cantidad }) => {
    subtotal += producto.precio * cantidad;
    const div = document.createElement('div');
    div.className = 'co-summary-item';
    div.innerHTML = `
      <img class="co-summary-img"
        src="${producto.imagen}"
        alt="${producto.nombre}"
        onerror="this.src='https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80'">
      <div class="co-summary-info">
        <p class="co-summary-nombre">${producto.nombre}</p>
        <p class="co-summary-qty">Cantidad: ${cantidad}</p>
      </div>
      <span class="co-summary-price">$${(producto.precio * cantidad).toLocaleString('es-MX')}</span>
    `;
    itemsEl.appendChild(div);
  });

  subEl.textContent  = `$${subtotal.toLocaleString('es-MX')} MXN`;
  totalEl.textContent = `$${subtotal.toLocaleString('es-MX')} MXN`;
}

renderizarResumen();

// ════════════════════════════════════════════════
//  TARJETA — Preview en tiempo real
// ════════════════════════════════════════════════
const inputTarjeta  = document.getElementById('cTarjeta');
const inputTitular  = document.getElementById('cTitular');
const inputVence    = document.getElementById('cVence');

// Formatear número: grupos de 4
inputTarjeta.addEventListener('input', () => {
  let v = inputTarjeta.value.replace(/\D/g,'').slice(0,16);
  inputTarjeta.value = v.replace(/(.{4})/g,'$1 ').trim();
  // Preview
  const display = v.padEnd(16,'•').replace(/(.{4})/g,'$1 ').trim();
  document.getElementById('cardNumDisplay').textContent = display;
});

// Formatear vencimiento MM/AA
inputVence.addEventListener('input', () => {
  let v = inputVence.value.replace(/\D/g,'').slice(0,4);
  if (v.length >= 3) v = v.slice(0,2) + '/' + v.slice(2);
  inputVence.value = v;
  document.getElementById('cardExpDisplay').textContent = v || 'MM/AA';
});

// Preview titular
inputTitular.addEventListener('input', () => {
  const v = inputTitular.value.toUpperCase() || 'NOMBRE APELLIDO';
  document.getElementById('cardNameDisplay').textContent = v.slice(0,22);
});

// ════════════════════════════════════════════════
//  VALIDACIÓN
// ════════════════════════════════════════════════
function setError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; }
  const input = document.getElementById(id.replace('err','c').charAt(0).toLowerCase() +
    id.replace('err','c').slice(1));
  if (input) input.classList.toggle('error', !!msg);
}
function clearErrors() {
  document.querySelectorAll('.co-error').forEach(e => e.textContent = '');
  document.querySelectorAll('.co-input').forEach(i => {
    i.classList.remove('error','valid');
  });
}
function markValid(id) {
  const input = document.getElementById(id);
  if (input) { input.classList.remove('error'); input.classList.add('valid'); }
}

function validar() {
  clearErrors();
  let ok = true;

  // Nombre
  const nombre = document.getElementById('cNombre').value.trim();
  if (!nombre || nombre.length < 3) {
    setError('errNombre','Ingresa tu nombre completo'); ok = false;
  } else markValid('cNombre');

  // Email
  const email = document.getElementById('cEmail').value.trim();
  const reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!reEmail.test(email)) {
    setError('errEmail','Ingresa un correo válido'); ok = false;
  } else markValid('cEmail');

  // Calle
  const calle = document.getElementById('cCalle').value.trim();
  if (!calle || calle.length < 5) {
    setError('errCalle','Ingresa tu dirección'); ok = false;
  } else markValid('cCalle');

  // Ciudad
  const ciudad = document.getElementById('cCiudad').value.trim();
  if (!ciudad) {
    setError('errCiudad','Ingresa tu ciudad'); ok = false;
  } else markValid('cCiudad');

  // CP
  const cp = document.getElementById('cCP').value.trim();
  if (!/^\d{5}$/.test(cp)) {
    setError('errCP','Código postal de 5 dígitos'); ok = false;
  } else markValid('cCP');

  // Estado
  const estado = document.getElementById('cEstado').value;
  if (!estado) {
    setError('errEstado','Selecciona tu estado'); ok = false;
  } else markValid('cEstado');

  // Tarjeta
  const tarjeta = document.getElementById('cTarjeta').value.replace(/\s/g,'');
  if (!/^\d{16}$/.test(tarjeta)) {
    setError('errTarjeta','Ingresa los 16 dígitos de tu tarjeta'); ok = false;
  } else markValid('cTarjeta');

  // Titular
  const titular = document.getElementById('cTitular').value.trim();
  if (!titular || titular.length < 3) {
    setError('errTitular','Ingresa el nombre del titular'); ok = false;
  } else markValid('cTitular');

  // Vencimiento
  const vence = document.getElementById('cVence').value;
  if (!/^\d{2}\/\d{2}$/.test(vence)) {
    setError('errVence','Formato MM/AA'); ok = false;
  } else {
    const [mm, aa] = vence.split('/').map(Number);
    const now = new Date();
    const cardYear  = 2000 + aa;
    const cardMonth = mm;
    if (mm < 1 || mm > 12 || cardYear < now.getFullYear() ||
        (cardYear === now.getFullYear() && cardMonth < now.getMonth()+1)) {
      setError('errVence','Tarjeta vencida o fecha inválida'); ok = false;
    } else markValid('cVence');
  }

  // CVV
  const cvv = document.getElementById('cCVV').value.trim();
  if (!/^\d{3,4}$/.test(cvv)) {
    setError('errCVV','CVV de 3 o 4 dígitos'); ok = false;
  } else markValid('cCVV');

  return ok;
}

// ════════════════════════════════════════════════
//  ENVIAR PEDIDO — simulación async
// ════════════════════════════════════════════════
document.getElementById('btnPagar').addEventListener('click', async () => {
  if (!validar()) {
    // Scroll al primer error
    const firstError = document.querySelector('.co-input.error');
    if (firstError) firstError.scrollIntoView({ behavior:'smooth', block:'center' });
    return;
  }

  const btn       = document.getElementById('btnPagar');
  const btnTexto  = document.getElementById('btnPagarTexto');
  const btnLoader = document.getElementById('btnPagarLoader');

  btn.disabled = true;
  btnTexto.classList.add('hidden');
  btnLoader.classList.remove('hidden');

  // Simular procesamiento de pago (2 segundos)
  await new Promise(r => setTimeout(r, 2000));

  // Generar folio
  const folio = '#RB-' + Math.floor(100000 + Math.random() * 900000);

  // Fecha estimada: hoy + 5 días hábiles
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + 7);
  const fechaStr = fecha.toLocaleDateString('es-MX', { weekday:'long', day:'numeric', month:'long' });

  // Total
  const total = carrito.reduce((s,c) => s + c.producto.precio * c.cantidad, 0);
  const email = document.getElementById('cEmail').value.trim();

  // Limpiar carrito
  sessionStorage.removeItem('rb_carrito');

  // Mostrar confirmación
  mostrarConfirmacion({ folio, fecha: fechaStr, total, email });
});

// ════════════════════════════════════════════════
//  PÁGINA DE CONFIRMACIÓN
// ════════════════════════════════════════════════
function mostrarConfirmacion({ folio, fecha, total, email }) {
  document.getElementById('pageCheckout').classList.add('hidden');
  document.getElementById('pageConfirmacion').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  document.getElementById('confirmFolio').textContent   = folio;
  document.getElementById('confirmFecha').textContent   = fecha;
  document.getElementById('confirmMonto').textContent   = `$${total.toLocaleString('es-MX')} MXN`;
  document.getElementById('confirmSub').textContent     = `Te enviaremos los detalles a ${email}`;

  // Items en confirmación
  const confirmItemsEl = document.getElementById('confirmItems');
  confirmItemsEl.innerHTML = '';
  carrito.forEach(({ producto, cantidad }, i) => {
    const div = document.createElement('div');
    div.className = 'confirm-item';
    div.style.animationDelay = `${i * 80}ms`;
    div.innerHTML = `
      <img src="${producto.imagen}" alt="${producto.nombre}"
        onerror="this.src='https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80'">
      <div>
        <p class="confirm-item-nombre">${producto.nombre}</p>
        <p class="confirm-item-det">Cantidad: ${cantidad} · $${(producto.precio * cantidad).toLocaleString('es-MX')} MXN</p>
      </div>
    `;
    confirmItemsEl.appendChild(div);
  });

  // Limpiar carrito local (ya no se necesita)
  carrito = [];
}
