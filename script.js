const API_URL = 'http://localhost:8080/api/products';

let stockChart, salesChart;

const users = [
  { username: "manager", password: "123", role: "manager" },
  { username: "staff", password: "123", role: "staff" }
];
const loginPage = document.getElementById("loginPage");
const managerPage = document.getElementById("managerPage");
const staffPage = document.getElementById("staffPage");

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const user = users.find(u => u.username === username && u.password === password);
  
  if (!user) {
    alert("Invalid credentials!");
    return;
  }
  
  loginPage.classList.remove("active");
  if (user.role === "manager") {
    managerPage.classList.add("active");
    renderManager();
  } else {
    staffPage.classList.add("active");
    renderStaff();
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  managerPage.classList.remove("active");
  loginPage.classList.add("active");
});
document.getElementById("logoutBtnStaff").addEventListener("click", () => {
  staffPage.classList.remove("active");
  loginPage.classList.add("active");
});

async function fetchProducts() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Could not fetch products.");
    return await response.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

async function fetchSales() {
  try {
    const response = await fetch('http://localhost:8080/api/sales');
    if (!response.ok) throw new Error("Could not fetch sales.");
    return await response.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

document.getElementById("addProductForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("productName").value.trim();
  const qty = parseInt(document.getElementById("productQty").value);
  const price = parseFloat(document.getElementById("productPrice").value);
  
  const newProd = { name, qty, price };

  try {
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProd)
    });
    e.target.reset();
    renderManager(); 
  } catch (error) {
    console.error("Failed to add product:", error);
  }
});


async function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) return;

  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    renderManager(); 
  } catch (error) {
    console.error("Failed to delete product:", error);
  }
}

async function sellProduct(id) {
  try {
    const response = await fetch(`${API_URL}/${id}/sell`, { method: 'POST' });
    if (!response.ok) {
        alert("Product is out of stock!");
        return;
    }
    if (managerPage.classList.contains('active')) {
      renderManager();
    }
    if (staffPage.classList.contains('active')) {
      renderStaff();
    }
  } catch (error) {
    console.error("Failed to sell product:", error);
  }
}

async function renderManager() {
  const products = await fetchProducts();
  const tbody = document.querySelector("#productTable tbody");
  tbody.innerHTML = "";
  products.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td>${p.name}</td>
        <td>${p.qty}</td>
        <td>₹${p.price}</td>
        <td><button class="delete" onclick="deleteProduct(${p.id})">Delete</button></td>
      </tr>
    `;
  });
  updateCharts(products); 
}

async function renderStaff() {
  const products = await fetchProducts();
  const tbody = document.querySelector("#sellTable tbody");
  tbody.innerHTML = "";
  products.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td>${p.name}</td>
        <td>${p.qty}</td>
        <td>₹${p.price}</td>
        <td><button class="sell" ${p.qty === 0 ? 'disabled' : ''} onclick="sellProduct(${p.id})">Sell</button></td>
      </tr>
    `;
  });
}


async function updateCharts(products) {
  const stockCtx = document.getElementById("stockChart").getContext("2d");
  if (stockChart) stockChart.destroy();
  stockChart = new Chart(stockCtx, {
    type: "bar",
    data: {
      labels: products.map(p => p.name),
      datasets: [{
        label: "Quantity in Stock",
        data: products.map(p => p.qty),
        backgroundColor: "rgba(37,117,252,0.7)"
      }]
    }
  });

  const sales = await fetchSales();
  const salesByDay = {};

  sales.forEach(s => {
    const date = s.saleDate.split('T')[0];
    salesByDay[date] = (salesByDay[date] || 0) + s.price;
  });

  const labels = Object.keys(salesByDay).sort(); 
  const values = labels.map(label => salesByDay[label]);

  const salesCtx = document.getElementById("salesChart").getContext("2d");
  if (salesChart) salesChart.destroy();
  salesChart = new Chart(salesCtx, {
    type: "line",
    data: {
      labels: labels.length > 0 ? labels : ['No sales yet'],
      datasets: [{
        label: "Revenue",
        data: values.length > 0 ? values : [0],
        borderColor: "green",
        fill: false,
        tension: 0.1
      }]
    }
  });
}