// Direcciones de la "tienda" (API)
const URL_PRODUCTOS = "https://fakestoreapi.com/products";
const URL_CATEGORIAS = "https://fakestoreapi.com/products/categories"; 

// 2. Función para buscar los productos generales
async function obtenerProductos() {
    try {
        const respuesta = await fetch(URL_PRODUCTOS);
        const datos = await respuesta.json();
        mostrarProductos(datos);
    } catch (error) {
        console.error("Error al buscar productos: ", error);
        document.getElementById("contenedor-productos").innerHTML = "<p>Hubo un error al cargar los productos. Intente más tarde.</p>";
    }
    
}

// Función para dibujar las tarjetas de los productos en el HTML
function mostrarProductos(lista) {
    const contenedor = document.getElementById("contenedor-productos");
    contenedor.innerHTML = ""; // Limpiamos el contenedor

    lista.forEach(producto => {
        const card = document.createElement("div");
        card.className = "card-producto"; 

        card.innerHTML = `
            <img src="${producto.image}" alt="${producto.title}">
            <div class="info-producto">
                <h3>${producto.title}</h3>
                <p class="precio">$${producto.price}</p>
                <button class="btn-detalle">Ver Detalle</button>
                <button class="btn-agregar">Agregar al carrito</button>
            </div>
        `;

        // Evento para abrir el modal al hacer clic en "Ver Detalle"
        const btnDetalle = card.querySelector(".btn-detalle");
        btnDetalle.addEventListener("click", () => {
            console.log("¡Clic detectado en:", producto.title, "!"); // <-- Agregá esta línea
            abrirModal(producto);
        });
        const btnAgregar = card.querySelector(".btn-agregar");
        btnAgregar.addEventListener("click", () => {
            agregarAlCarrito(producto);
        });

        contenedor.appendChild(card);
    });
}

// Función para pedir la lista de categorías
async function obtenerCategorias() {
    try {
        const respuesta = await fetch(URL_CATEGORIAS);
        const categorias = await respuesta.json();
        llenarComboCategorias(categorias);
    } catch (error) {
        console.error("Error al traer categorías:", error);
    }
}

// Función para dibujar las opciones del selector de categorías
function llenarComboCategorias(categorias) {
    const select = document.getElementById("filtroCategorias"); 
    
    categorias.forEach(categoria => {
        const opcion = document.createElement("option");
        opcion.value = categoria;
        //pone la primer letra en mayuscula
        opcion.textContent = categoria.charAt(0).toUpperCase() + categoria.slice(1);
        select.appendChild(opcion);
    });
}

// Función para abrir el Modal con los detalles del producto
function abrirModal(producto) {
    const modal = document.getElementById("modal-producto");
    const contenedorDetalle = document.getElementById("detalle-producto-modal");
  
    contenedorDetalle.innerHTML = `
        <h2>${producto.title}</h2>
        <img src="${producto.image}" style="width:100px; display:block; margin:10px auto; object-fit:contain;">
        <p>${producto.description}</p>
        <p><strong>Precio: $${producto.price}</strong></p>
        <button class="btn-agregar" id="btn-agregar-modal">Agregar al carrito</button>
    `;
      const btnAgregarModal = document.getElementById("btn-agregar-modal");
    btnAgregarModal.addEventListener("click", () => {
        agregarAlCarrito(producto);
    });
    modal.style.display = "block";
}

// Evento que se ejecuta obligatoriamente cuando el HTML termina de cargar
document.addEventListener("DOMContentLoaded", () => {
    // Inicializamos las cargas de la API
    obtenerProductos(); 
    obtenerCategorias(); 
    
    // Configuramos el funcionamiento del filtro de categorías
    const comboCategorias = document.getElementById("filtroCategorias");
    if (comboCategorias) {
        comboCategorias.addEventListener("change", async (evento) => {
            const categoriaElegida = evento.target.value;
            let urlDestino = URL_PRODUCTOS; 

            if (categoriaElegida !== "todos") {
                urlDestino = `https://fakestoreapi.com/products/category/${categoriaElegida}`;
            }

            try {
                document.getElementById("contenedor-productos").innerHTML = "<p>Filtrando...</p>";
                const respuesta = await fetch(urlDestino);
                const productosFiltrados = await respuesta.json();
                mostrarProductos(productosFiltrados); 
            } catch (error) {
                console.error("Error al filtrar los productos:", error);
            }
        });
        // --- Conectar el botón para abrir el Carrito ---
        const btnVerCarrito = document.getElementById("btn-ver-carrito");  //apuntar al botón
        const modalCarrito = document.getElementById("modal-carrito");
        const btnCerrarCarrito = document.getElementById("cerrar-carrito-btn");
        const btnVaciar = document.getElementById("btn-vaciar-carrito");

        // el evento se engancha al BOTÓN de "Ver carrito" 
        if (btnVerCarrito) {
            btnVerCarrito.addEventListener("click", abrirModalCarrito);
        }

        // Cerrar carrito con la X 
        if (btnCerrarCarrito) {
            btnCerrarCarrito.onclick = () => {
                modalCarrito.style.display = "none";
            };
        }

        // Vaciar el carrito por completo 
        if (btnVaciar) {
            btnVaciar.onclick = () => {
                carrito = [];
                localStorage.removeItem("carrito-tiendita");
                actualizarContador();
                abrirModalCarrito();
            };
        }
    }

    // Configura el cierre de la ventana modal
    const modal = document.getElementById("modal-producto");
    const btnCerrar = document.querySelector(".cerrar-modal");

    if (btnCerrar && modal) {
        btnCerrar.onclick = () => {
            modal.style.display = "none";
        };

        window.onclick = (event) => {
            if (event.target == modal) {
                modal.style.display = "none";
            }
        };
    }
});
//  LÓGICA DEL CARRITO 

// Carga el carrito desde localStorage (si existe), o arranca vacío []
let carrito = JSON.parse(localStorage.getItem("carrito-tiendita")) || [];

// Al cargar el archivo por primera vez, actualiza el contador por si había guardado algo antes
actualizarContador();

function agregarAlCarrito(producto) {
    carrito.push(producto);

    // Guarda la lista actualizada en la persistencia local (localStorage)
    localStorage.setItem("carrito-tiendita", JSON.stringify(carrito));

    console.log("Producto agregado:", producto.title);
    actualizarContador();
}

function actualizarContador() {
    const contador = document.getElementById("contador-carrito");
    if (contador) {
        contador.textContent = `🛒 Carrito (${carrito.length})`;
    }
}

// Función para eliminar UN SOLO producto del carrito
function eliminarDelCarrito(indice) {
    // El método splice borra 1 elemento del array en la posición exacta (indice)
    carrito.splice(indice, 1);

    // Guardamos el nuevo changuito actualizado en la memoria
    localStorage.setItem("carrito-tiendita", JSON.stringify(carrito));

    // Actualizamos el número del encabezado y volvemos a dibujar la ventana
    actualizarContador();
    abrirModalCarrito();
}
// Función para abrir el carrito y CALCULAR totales
function abrirModalCarrito() {
    const modalCarrito = document.getElementById("modal-carrito");
    const contenedorItems = document.getElementById("items-carrito-contenedor");
    const txtCantidad = document.getElementById("total-cantidad");
    const txtPrecio = document.getElementById("total-precio");

    contenedorItems.innerHTML = ""; // Limpia lo anterior

    if (carrito.length === 0) {
        contenedorItems.innerHTML = "<p>El carrito está vacío.</p>";
    } else {
        // Recorre el changuito y dibuja cada fila (ahora con su 'index')
        // Recorre el changuito y dibujamos cada fila (ahora con su 'index')
        carrito.forEach((item, index) => {
            const fila = document.createElement("div");
            fila.className = "item-carrito";

            //  Le suma el botón del tachito al final de la fila 
            fila.innerHTML = `
                <img src="${item.image}" alt="${item.title}" class="img-mini-carrito">
                <h4>${item.title}</h4>
                <p><strong>$${item.price}</strong></p>
                <button class="btn-eliminar-item" title="Eliminar producto">
                <span class="material-icons">delete</span></button>
            `;

            // Busca el tachito que acabamos de crear en ESTA fila
            const btnEliminar = fila.querySelector(".btn-eliminar-item");

            // Le conecta el clic diciéndole exactamente qué número (index) borrar
            btnEliminar.addEventListener("click", () => {
                eliminarDelCarrito(index);
            });

            contenedorItems.appendChild(fila);
        
        });
    }

    //  Calculala cantidad y el total a pagar
    txtCantidad.textContent = carrito.length;

    // Suma todos los precios usando reduce
    const totalPagar = carrito.reduce((acumulador, item) => acumulador + item.price, 0);
    txtPrecio.textContent = totalPagar.toFixed(2); // Limita a 2 decimales

    modalCarrito.style.display = "block";
}