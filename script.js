
const WHATSAPP_NUMBER = "5588999999999";

// Produtos


const products = [
  {
    id: 1,
    name: "Arroz 1kg",
    category: "Mercearia",
    price: 6.49,
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600"
  },
  {
    id: 4,
    name: "Óleo de soja 900ml",
    category: "Mercearia",
    price: 6.89,
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600"
  },
  {
    id: 6,
    name: "Café 250g",
    category: "Mercearia",
    price: 9.99,
    image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600"
  },
  {
    id: 7,
    name: "Leite 1L",
    category: "Mercearia",
    price: 5.49,
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600"
  },
  {
    id: 8,
    name: "Biscoito ",
    category: "Mercearia",
    price: 2.99,
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600"
  },
  {
    id: 10,
    name: "Água mineral 1,5L",
    category: "Bebidas",
    price: 2.50,
    image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600"
  },
  {
    id: 11,
    name: "Suco de caixa 1L",
    category: "Bebidas",
    price: 5.99,
    image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600"
  },
  {
    id: 15,
    name: "Sabonete",
    category: "Higiene",
    price: 2.79,
    image: "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?w=600"
  },
  {
    id: 18,
    name: "Banana (kg)",
    category: "Hortifruti",
    price: 4.99,
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600"
  },
  {
    id: 19,
    name: "Maçã (kg)",
    category: "Hortifruti",
    price: 8.99,
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600"
  },
  {
    id: 20,
    name: "Tomate (kg)",
    category: "Hortifruti",
    price: 6.49,
    image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600"
  }
];



let selectedCategory = "Todos";
let cart = [];

const grid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");

const money = value => value.toLocaleString("pt-BR", {
  style: "currency",
  currency: "BRL"
});

// Exibe os produtos
function renderProducts() {
  const term = searchInput.value.trim().toLocaleLowerCase("pt-BR");

  const filtered = products.filter(product => {
    const matchesCategory =
      selectedCategory === "Todos" ||
      product.category === selectedCategory;

    const matchesSearch =
      product.name.toLocaleLowerCase("pt-BR").includes(term) ||
      product.category.toLocaleLowerCase("pt-BR").includes(term);

    return matchesCategory && matchesSearch;
  });

  grid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-picture">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <img src="${product.image}" alt="Ilustração de ${product.name}" loading="lazy">
      </div>

      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>

        <div class="price">
          ${money(product.price)}
          <small>${product.category === "Hortifruti" ? "/ kg" : "/ un."}</small>
        </div>

        <button class="add-btn" data-add="${product.id}" type="button">
          + Adicionar ao carrinho
        </button>
      </div>
    </article>
  `).join("");

  document.getElementById("emptyState").hidden = filtered.length > 0;

  document.getElementById("resultCount").textContent =
    `${filtered.length} ${filtered.length === 1 ? "produto" : "produtos"}`;
}

// Atualiza o carrinho
function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = money(total);

  const container = document.getElementById("cartItems");

  if (!cart.length) {
    container.innerHTML = `
      <div class="cart-empty">
        <div style="font-size:42px">🛒</div>
        <p>Seu carrinho ainda está vazio.</p>
        <small>Adicione produtos para montar seu pedido.</small>
      </div>
    `;
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-row">
      <img class="cart-product-image" src="${item.image}" alt="${item.name}">

      <div class="cart-item-info">
        <b>${item.name}</b>
        <small>${money(item.price)} cada</small>

        <div class="qty">
          <button data-change="${item.id}" data-delta="-1" type="button" aria-label="Diminuir quantidade">−</button>
          <span>${item.qty}</span>
          <button data-change="${item.id}" data-delta="1" type="button" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>

      <span class="cart-price">${money(item.price * item.qty)}</span>
    </div>
  `).join("");
}

// Adiciona produto
function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  const found = cart.find(item => item.id === id);

  if (found) {
    found.qty++;
  } else {
    cart.push({...product, qty:1});
  }

  updateCart();
}

// Altera quantidade
function changeQty(id, delta) {
  const item = cart.find(product => product.id === id);
  if (!item) return;

  item.qty += delta;

  if (item.qty <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  updateCart();
}

// Abre e fecha carrinho
function setCartOpen(open) {
  document.getElementById("cartDrawer").classList.toggle("open", open);
  document.getElementById("overlay").classList.toggle("show", open);
  document.getElementById("cartDrawer").setAttribute("aria-hidden", String(!open));
}

// Categorias
document.getElementById("categories").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  selectedCategory = button.dataset.category;

  document.querySelectorAll(".category").forEach(item => {
    item.classList.toggle("active", item === button);
  });

  renderProducts();
});

// Adicionar produtos ao carrinho
grid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  addToCart(Number(button.dataset.add));

  button.textContent = "✓ Adicionado";
  button.disabled = true;

  setTimeout(() => {
    button.textContent = "+ Adicionar ao carrinho";
    button.disabled = false;
  }, 900);
});

// Alterar quantidade no carrinho
document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-change]");
  if (!button) return;

  changeQty(
    Number(button.dataset.change),
    Number(button.dataset.delta)
  );
});

// Pesquisa
searchInput.addEventListener("input", renderProducts);

document.getElementById("clearSearch").addEventListener("click", () => {
  searchInput.value = "";
  renderProducts();
  searchInput.focus();
});

// Botões do carrinho
document.getElementById("openCart").addEventListener("click", () => setCartOpen(true));
document.getElementById("closeCart").addEventListener("click", () => setCartOpen(false));
document.getElementById("overlay").addEventListener("click", () => setCartOpen(false));

// Abrir formulário de pedido
document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) {
    alert("Adicione pelo menos um produto ao carrinho.");
    return;
  }

  setCartOpen(false);
  document.getElementById("orderModal").classList.add("show");
  document.getElementById("customerName").focus();
});

// Fechar formulário
function closeOrderModal() {
  document.getElementById("orderModal").classList.remove("show");
}

document.getElementById("closeModal").addEventListener("click", closeOrderModal);

document.getElementById("orderModal").addEventListener("click", event => {
  if (event.target.id === "orderModal") {
    closeOrderModal();
  }
});

// Finalizar pedido pelo WhatsApp
document.getElementById("customerForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!cart.length) {
    alert("Seu carrinho está vazio.");
    closeOrderModal();
    return;
  }

  const name = document.getElementById("customerName").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();

  if (!name || !address) {
    alert("Preencha seu nome e endereço.");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const lines = cart.map(item =>
    `• ${item.qty}x ${item.name} - ${money(item.price * item.qty)}`
  );

  const message = [
    "🛒 *NOVO PEDIDO - MERCANTIL NO PREÇO*",
    "",
    `👤 *Cliente:* ${name}`,
    `📍 *Endereço:* ${address}`,
    phone ? `📞 *Telefone:* ${phone}` : null,
    "",
    "🧾 *PRODUTOS:*",
    ...lines,
    "",
    `💰 *TOTAL ESTIMADO: ${money(total)}*`,
    "",
    "_Valores sujeitos à confirmação pela loja._"
  ].filter(line => line !== null).join("\n");

  const whatsappURL =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  window.location.href = whatsappURL;
});

// Fechar janelas com ESC
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    setCartOpen(false);
    closeOrderModal();
  }
});

// Inicialização
renderProducts();
updateCart();
