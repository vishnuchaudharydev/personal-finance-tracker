const API = "http://localhost:8080";
let editId = null;
let chart = null;

async function loadTransactions() {
    const res = await fetch(`${API}/transactions`);
    const data = await res.json();
    renderCards(data);
    renderChart(data);
    renderTransactions(data);
}

function renderCards(data) {
    let income = 0, expense = 0;
    data.forEach(t => {
        if (t.type === "income") income += parseFloat(t.amount);
        else expense += parseFloat(t.amount);
    });
    document.querySelector(".cards .card:nth-child(1) h2").textContent = `₹${income - expense}`;
    document.querySelector(".cards .card:nth-child(2) h2").textContent = `+ ₹${income}`;
    document.querySelector(".cards .card:nth-child(3) h2").textContent = `- ₹${expense}`;
    document.querySelector(".cards .card:nth-child(4) h2").textContent = `₹${income * 0.2}`;
}

function renderChart(data) {
    let income = 0, expense = 0;
    data.forEach(t => {
        if (t.type === "income") income += parseFloat(t.amount);
        else expense += parseFloat(t.amount);
    });
    const ctx = document.getElementById("myChart").getContext("2d");
    if (chart) chart.destroy();
    chart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Income", "Expense"],
            datasets: [{
                data: [income, expense],
                backgroundColor: ["#22c55e", "#ef4444"],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: "white" } }
            }
        }
    });
}

function renderTransactions(data) {
    const container = document.querySelector(".transactions");
    const h2 = container.querySelector("h2");
    container.innerHTML = "";
    container.appendChild(h2);

    const icons = { Food: "🍔", Travel: "✈️", Shopping: "🛒", Salary: "💼", Bills: "💡", Entertainment: "🎬", Other: "💰" };

    data.slice(-5).reverse().forEach(t => {
        const div = document.createElement("div");
        div.className = "transaction";
        const icon = icons[t.category] || "💰";
        const date = new Date(t.date).toLocaleDateString("en-IN");
        div.innerHTML = `
            <div>
                <span>${icon} ${t.category}</span>
                <small style="display:block;color:#94a3b8;font-size:11px">${date} — ${t.description || ""}</small>
            </div>
            <div style="display:flex;align-items:center;gap:10px">
                <span class="${t.type === "income" ? "plus" : "minus"}">
                    ${t.type === "income" ? "+ " : "- "}₹${t.amount}
                </span>
                <button onclick="deleteTransaction(${t.id})" style="background:#ef444420;color:#ef4444;border:none;border-radius:8px;padding:4px 8px;cursor:pointer">🗑</button>
            </div>`;
        container.appendChild(div);
    });
}

async function deleteTransaction(id) {
    if (confirm("Delete karna chahte ho?")) {
        await fetch(`${API}/transactions/${id}`, { method: "DELETE" });
        loadTransactions();
    }
}

// + Open model with button
document.querySelector(".add-btn").onclick = () => {
    const modal = document.getElementById("modal");
    modal.style.display = "flex";
};

async function saveTransaction() {
    const type = document.getElementById("m-type").value;
    const category = document.getElementById("m-category").value;
    const amount = document.getElementById("m-amount").value;
    const description = document.getElementById("m-description").value;
    const date = document.getElementById("m-date").value;

    if (!category || !amount || !date) { alert("Sab fields bharo!"); return; }

    await fetch(`${API}/transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, category, amount, description, date })
    });

    document.getElementById("modal").style.display = "none";
    loadTransactions();
}

loadTransactions();

function logout() {
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

const user = JSON.parse(localStorage.getItem("user"));
if (!user) {
    window.location.href = "login.html";
} else {
    document.getElementById("user-name").textContent = "👋 " + user.name;
}