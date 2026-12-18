let admin = null;
try { admin = JSON.parse(localStorage.getItem("user")); } catch (e) {}

if (!admin) {
  localStorage.setItem("afterLogin", "admin.html");
  location.href = "login.html";
} else if (admin.role !== "admin") {
  location.href = "index.html";
}

function formatPrice(n) {
  return "Rs. " + n.toLocaleString("en-US");
}

function formatTime(iso) {
  return iso ? new Date(iso).toLocaleString() : "-";
}

function fill(tableId, headings, rows, emptyText) {
  const table = document.getElementById(tableId);
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  headings.forEach((h) => {
    const th = document.createElement("th");
    th.textContent = h;
    head.append(th);
  });
  const body = table.createTBody();
  if (rows.length === 0) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = headings.length;
    cell.textContent = emptyText;
    return;
  }
  rows.forEach((cells) => {
    const tr = body.insertRow();
    cells.forEach((c) => {
      const td = tr.insertCell();
      if (c instanceof Node) td.append(c);
      else td.textContent = c;
    });
  });
}

function showAdmin() {
  const accounts = JSON.parse(localStorage.getItem("accounts")) || {};
  const orders = JSON.parse(localStorage.getItem("orders")) || [];
  const log = JSON.parse(localStorage.getItem("activityLog")) || [];
  const emails = Object.keys(accounts);

  const revenue = orders.reduce((sum, o) => sum + o.total, 0);
  const loginCount = log.filter((e) => e.type === "Logged in").length;
  const stats = document.getElementById("stats");
  stats.replaceChildren();
  [["Users", emails.length], ["Orders", orders.length], ["Revenue", formatPrice(revenue)], ["Logins", loginCount]].forEach(([label, value]) => {
    const box = document.createElement("div");
    box.className = "stat";
    const num = document.createElement("strong");
    num.textContent = value;
    const text = document.createElement("span");
    text.textContent = label;
    box.append(num, text);
    stats.append(box);
  });

  const lastOf = (type, email) => {
    const found = log.filter((e) => e.type === type && e.email === email).pop();
    return found ? formatTime(found.time) : "-";
  };
  fill("users-table", ["Email", "Role", "Signed up", "Last login", "Orders"],
    emails.map((email) => [
      email,
      email === ADMIN_EMAIL ? "Admin" : "User",
      lastOf("Signed up", email),
      lastOf("Logged in", email),
      String(orders.filter((o) => o.email === email).length),
    ]),
    "No users yet.");

  fill("orders-table", ["Order", "Customer", "Items", "Total", "Payment", "Status", "Date"],
    orders.slice().reverse().map((order) => {
      const status = document.createElement("select");
      ["Pending", "Shipped", "Delivered"].forEach((name) => {
        const option = document.createElement("option");
        option.textContent = name;
        option.selected = order.status === name;
        status.append(option);
      });
      status.addEventListener("change", () => {
        order.status = status.value;
        localStorage.setItem("orders", JSON.stringify(orders));
      });
      return [
        order.no,
        order.name + " (" + order.email + "), " + order.phone + ", " + order.address,
        order.items.map((i) => i.qty + " x " + i.name).join(", "),
        formatPrice(order.total),
        order.payment,
        status,
        formatTime(order.time),
      ];
    }),
    "No orders yet.");

  fill("activity-table", ["When", "Who", "What"],
    log.slice().reverse().slice(0, 100).map((e) => [formatTime(e.time), e.email, e.type]),
    "No activity yet.");
}

if (admin && admin.role === "admin") {
  document.getElementById("clear-log").addEventListener("click", () => {
    if (confirm("Clear the whole activity log?")) {
      localStorage.removeItem("activityLog");
      showAdmin();
    }
  });
  window.addEventListener("storage", showAdmin);
  showAdmin();
}
