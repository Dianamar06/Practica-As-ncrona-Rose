// ============================================================
//  ROSE BOUTIQUE — app.js
//  Async: Fetch API · async/await · DOM · JSON
//  + Carrito de compras persistente en sesión
// ============================================================

// ── DOM refs ──
const btnCargar     = document.getElementById('btnCargar');
const lista         = document.getElementById('listaProductos');
const mensaje       = document.getElementById('mensaje');
const loading       = document.getElementById('loading');
const buscador      = document.getElementById('buscador');
const sinResultados = document.getElementById('sinResultados');
const contador      = document.getElementById('contador');
const btnAgregar    = document.getElementById('btnAgregar');
const mensajeForm   = document.getElementById('mensajeForm');
const navBtns       = document.querySelectorAll('.nav-btn');

// Carrito
const btnCarrito        = document.getElementById('btnCarrito');
const carritoDrawer     = document.getElementById('carritoDrawer');
const carritoOverlay    = document.getElementById('carritoOverlay');
const btnCerrarCarrito  = document.getElementById('btnCerrarCarrito');
const carritoItemsEl    = document.getElementById('carritoItems');
const carritoVacioEl    = document.getElementById('carritoVacio');
const carritoFooterEl   = document.getElementById('carritoFooter');
const carritoCountEl    = document.getElementById('carritoCount');
const carritoTotalEl    = document.getElementById('carritoTotal');
const btnVaciar         = document.getElementById('btnVaciar');

// ── Estado ──
let todosLosProductos = [];
let categoriaActiva   = 'Todos';
let carrito           = [];   // [{ producto, cantidad }]

// ════════════════════════════════════════════════
//  CARGAR PRODUCTOS (async/await + Fetch API)
// ════════════════════════════════════════════════
btnCargar.addEventListener('click', async () => {
  btnCargar.disabled = true;
  btnCargar.textContent = 'Cargando...';
  await cargarProductos();
  document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

async function cargarProductos() {
  mostrarLoading(true);
  setMensaje('Cargando colección...');

  try {
    // ── Fetch API ──
    const respuesta = await fetch('/api/productos');
    if (!respuesta.ok) throw new Error(`Error HTTP: ${respuesta.status}`);

    // ── Parsear JSON ──
    const productos = await respuesta.json();
    todosLosProductos = productos;

    setMensaje('');
    renderizarProductos(filtrarProductos());

    btnCargar.textContent = 'Recargar colección';
    btnCargar.disabled = false;

  } catch (error) {
    setMensaje('✦ Error al cargar la colección. Intenta de nuevo.');
    console.error('Error:', error);
    btnCargar.textContent = 'Ver colección';
    btnCargar.disabled = false;
  } finally {
    mostrarLoading(false);
  }
}

// ════════════════════════════════════════════════
//  FILTRAR PRODUCTOS
// ════════════════════════════════════════════════
function filtrarProductos() {
  const query = buscador.value.toLowerCase().trim();
  return todosLosProductos.filter(p => {
    const cat  = categoriaActiva === 'Todos' || p.categoria === categoriaActiva;
    const text = !query ||
      p.nombre.toLowerCase().includes(query) ||
      p.categoria.toLowerCase().includes(query) ||
      (p.descripcion && p.descripcion.toLowerCase().includes(query));
    return cat && text;
  });
}

// ════════════════════════════════════════════════
//  RENDERIZAR TARJETAS — actualiza el DOM
// ════════════════════════════════════════════════
function renderizarProductos(productos) {
  lista.innerHTML = '';
  actualizarContador(productos.length);

  if (productos.length === 0 && todosLosProductos.length > 0) {
    sinResultados.classList.remove('hidden');
    return;
  }
  sinResultados.classList.add('hidden');

  productos.forEach((producto, i) => {
    const enCarrito = carrito.some(c => c.producto.id === producto.id);
    const tarjeta = document.createElement('div');
    tarjeta.classList.add('tarjeta');
    tarjeta.style.animationDelay = `${i * 60}ms`;

    tarjeta.innerHTML = `
      <div class="tarjeta-img-wrap">
        <img
          class="tarjeta-img"
          src="${producto.imagen}"
          alt="${producto.nombre}"
          loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80'"
        >
        <span class="tarjeta-badge">${producto.categoria}</span>
      </div>
      <div class="tarjeta-body">
        <h3 class="tarjeta-nombre">${producto.nombre}</h3>
        <p class="tarjeta-desc">${producto.descripcion || ''}</p>
        <div class="tarjeta-footer">
          <div class="tarjeta-precio">
            <span>$</span>${producto.precio.toLocaleString('es-MX')}
          </div>
          <button
            class="btn-agregar-carrito ${enCarrito ? 'agregado' : ''}"
            data-id="${producto.id}"
            title="${enCarrito ? 'En el carrito' : 'Agregar al carrito'}"
          >${enCarrito ? '✓' : '♡'}</button>
        </div>
      </div>
    `;

    // Evento agregar al carrito
    tarjeta.querySelector('.btn-agregar-carrito')
      .addEventListener('click', () => agregarAlCarrito(producto));

    lista.appendChild(tarjeta);
  });
}

// ════════════════════════════════════════════════
//  CARRITO — lógica completa
// ════════════════════════════════════════════════

// Abrir / cerrar drawer
btnCarrito.addEventListener('click', abrirCarrito);
btnCerrarCarrito.addEventListener('click', cerrarCarrito);
carritoOverlay.addEventListener('click', cerrarCarrito);

function abrirCarrito() {
  carritoDrawer.classList.add('open');
  carritoOverlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function cerrarCarrito() {
  carritoDrawer.classList.remove('open');
  carritoOverlay.classList.add('hidden');
  document.body.style.overflow = '';
}

// Agregar producto
function agregarAlCarrito(producto) {
  const existente = carrito.find(c => c.producto.id === producto.id);
  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ producto, cantidad: 1 });
  }
  actualizarCarritoUI();
  animarBotonCarrito(producto.id);
  abrirCarrito();
}

// Cambiar cantidad
function cambiarCantidad(id, delta) {
  const item = carrito.find(c => c.producto.id === id);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) {
    carrito = carrito.filter(c => c.producto.id !== id);
  }
  actualizarCarritoUI();
  // Refrescar estado de botones en la grid
  renderizarProductos(filtrarProductos());
}

// Eliminar item
function eliminarItem(id) {
  carrito = carrito.filter(c => c.producto.id !== id);
  actualizarCarritoUI();
  renderizarProductos(filtrarProductos());
}

// Vaciar carrito
btnVaciar.addEventListener('click', () => {
  carrito = [];
  actualizarCarritoUI();
  renderizarProductos(filtrarProductos());
});

// Actualizar toda la UI del carrito
function actualizarCarritoUI() {
  const total    = carrito.reduce((s, c) => s + c.producto.precio * c.cantidad, 0);
  const cantidad = carrito.reduce((s, c) => s + c.cantidad, 0);

  // Badge contador
  carritoCountEl.textContent = cantidad;
  carritoCountEl.classList.toggle('hidden', cantidad === 0);

  // Total
  carritoTotalEl.textContent = `$${total.toLocaleString('es-MX')} MXN`;

  // Vacío vs items
  if (carrito.length === 0) {
    carritoItemsEl.innerHTML = '';
    carritoVacioEl.classList.remove('hidden');
    carritoFooterEl.classList.add('hidden');
  } else {
    carritoVacioEl.classList.add('hidden');
    carritoFooterEl.classList.remove('hidden');
    renderizarItemsCarrito();
  }
}

// Renderizar items en el drawer
function renderizarItemsCarrito() {
  carritoItemsEl.innerHTML = '';

  carrito.forEach(({ producto, cantidad }) => {
    const div = document.createElement('div');
    div.classList.add('carrito-item');
    div.innerHTML = `
      <img
        class="carrito-item-img"
        src="${producto.imagen}"
        alt="${producto.nombre}"
        onerror="this.src='https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80'"
      >
      <div class="carrito-item-info">
        <p class="carrito-item-nombre">${producto.nombre}</p>
        <p class="carrito-item-cat">${producto.categoria}</p>
        <div class="carrito-item-controles">
          <button class="btn-cantidad btn-menos" data-id="${producto.id}">−</button>
          <span class="item-cantidad">${cantidad}</span>
          <button class="btn-cantidad btn-mas" data-id="${producto.id}">+</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">
        <button class="btn-eliminar" data-id="${producto.id}" title="Eliminar">✕</button>
        <span class="carrito-item-precio">$${(producto.precio * cantidad).toLocaleString('es-MX')}</span>
      </div>
    `;

    div.querySelector('.btn-menos').addEventListener('click',
      () => cambiarCantidad(producto.id, -1));
    div.querySelector('.btn-mas').addEventListener('click',
      () => cambiarCantidad(producto.id, +1));
    div.querySelector('.btn-eliminar').addEventListener('click',
      () => eliminarItem(producto.id));

    carritoItemsEl.appendChild(div);
  });
}

// Animación feedback botón ♡ → ✓
function animarBotonCarrito(id) {
  const btn = lista.querySelector(`[data-id="${id}"]`);
  if (!btn) return;
  btn.textContent = '✓';
  btn.classList.add('agregado');
  btn.title = 'En el carrito';
}

// ════════════════════════════════════════════════
//  FILTROS + BÚSQUEDA
// ════════════════════════════════════════════════
buscador.addEventListener('input', () => {
  if (todosLosProductos.length === 0) return;
  renderizarProductos(filtrarProductos());
});

navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    navBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    categoriaActiva = btn.dataset.cat;
    if (todosLosProductos.length === 0) return;
    renderizarProductos(filtrarProductos());
  });
});

// ════════════════════════════════════════════════
//  FORMULARIO — agregar nueva prenda (POST async)
// ════════════════════════════════════════════════
btnAgregar.addEventListener('click', async () => {
  const nombre      = document.getElementById('fNombre').value.trim();
  const precio      = document.getElementById('fPrecio').value.trim();
  const categoria   = document.getElementById('fCategoria').value;
  const imagen      = document.getElementById('fImagen').value.trim();
  const descripcion = document.getElementById('fDescripcion').value.trim();

  if (!nombre || !precio || !categoria) {
    mensajeForm.textContent = '✦ Por favor completa nombre, precio y categoría.';
    mensajeForm.style.color = 'var(--rose-deep)';
    return;
  }
  if (isNaN(precio) || parseFloat(precio) <= 0) {
    mensajeForm.textContent = '✦ El precio debe ser un número válido.';
    mensajeForm.style.color = 'var(--rose-deep)';
    return;
  }

  btnAgregar.disabled = true;
  btnAgregar.textContent = 'Agregando...';
  mensajeForm.textContent = '';

  try {
    const respuesta = await fetch('/api/productos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, precio, categoria, imagen, descripcion })
    });
    if (!respuesta.ok) throw new Error('Error al guardar');

    const nuevo = await respuesta.json();
    todosLosProductos.push(nuevo);
    renderizarProductos(filtrarProductos());

    ['fNombre','fPrecio','fCategoria','fImagen','fDescripcion']
      .forEach(id => { document.getElementById(id).value = ''; });

    mensajeForm.textContent = `✦ "${nuevo.nombre}" agregada a la colección.`;
    mensajeForm.style.color = 'var(--nude-dark)';

    setTimeout(() => {
      lista.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 300);

  } catch (error) {
    mensajeForm.textContent = '✦ No se pudo agregar la pieza. Intenta de nuevo.';
    mensajeForm.style.color = 'var(--rose-deep)';
    console.error(error);
  } finally {
    btnAgregar.disabled = false;
    btnAgregar.textContent = '✦ Agregar a la colección';
    setTimeout(() => { mensajeForm.textContent = ''; }, 4500);
  }
});

// ════════════════════════════════════════════════
//  UTILIDADES
// ════════════════════════════════════════════════
function actualizarContador(n) {
  if (todosLosProductos.length === 0) { contador.textContent = ''; return; }
  contador.textContent = n === 1 ? '1 pieza encontrada' : `${n} piezas encontradas`;
}
function mostrarLoading(show) {
  loading.classList.toggle('hidden', !show);
  if (show) lista.innerHTML = '';
}
function setMensaje(txt) { mensaje.textContent = txt; }

// ════════════════════════════════════════════════
//  CHECKOUT — guardar carrito y redirigir
// ════════════════════════════════════════════════
document.getElementById('btnCheckout').addEventListener('click', () => {
  if (carrito.length === 0) return;
  // Guardar carrito en sessionStorage para checkout.html
  sessionStorage.setItem('rb_carrito', JSON.stringify(carrito));
  window.location.href = 'checkout.html';
});
