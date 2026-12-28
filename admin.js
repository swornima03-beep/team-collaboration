import { auth, db, onAuthStateChanged, getRole, collection, doc, getDocs, deleteDoc,
         updateDoc, onSnapshot, query, orderBy, limit } from "./firebase.js";

function formatPrice(n) {
  return "Rs. " + Number(n || 0).toLocaleString("en-US");
}

// Firestore times are Timestamp objects (or null for a moment right after saving).
function formatTime(t) {
  return t && t.toDate ? t.toDate().toLocaleString() : "-";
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

// Latest data from Firebase, kept up to date by the listeners below.
let users = [];
let orders = [];
let log = [];

function showAdmin() {
  const revenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const loginCount = log.filter((e) => e.type === "Logged in").length;
  const stats = document.getElementById("stats");
  stats.replaceChildren();
  [["Users", users.length], ["Orders", orders.length], ["Revenue", formatPrice(revenue)], ["Logins", loginCount]].forEach(([label, value]) => {
    const box = document.createElement("div");
    box.className = "stat";
    const num = document.createElement("strong");
    num.textContent = value;
    const text = document.createElement("span");
    text.textContent = label;
    box.append(num, text);
    stats.append(box);
  });

  // log is newest first, so the first match is the latest one
  const lastOf = (type, email) => {
    const found = log.find((e) => e.type === type && e.email === email);
    return found ? formatTime(found.time) : "-";
  };
  fill("users-table", ["Email", "Role", "Signed up", "Last login", "Orders"],
    users.map((u) => [
      u.email,
      u.role === "admin" ? "Admin" : "User",
      u.createdAt ? formatTime(u.createdAt) : lastOf("Signed up", u.email),
      lastOf("Logged in", u.email),
      String(orders.filter((o) => o.uid === u.id).length),
    ]),
    "No users yet.");

  fill("orders-table", ["Order", "Customer", "Items", "Total", "Payment", "Status", "Date"],
    orders.map((order) => {
      const status = document.createElement("select");
      ["Pending", "Shipped", "Delivered"].forEach((name) => {
        const option = document.createElement("option");
        option.textContent = name;
        option.selected = order.status === name;
        status.append(option);
      });
      status.addEventListener("change", async () => {
        try {
          await updateDoc(doc(db, "orders", order.id), { status: status.value });
        } catch (e) {
          alert("Could not update the order status.");
          showAdmin();
        }
      });
      return [
        order.no,
        order.name + " (" + order.email + "), " + order.phone + ", " + order.address,
        (order.items || []).map((i) => i.qty + " x " + i.name).join(", "),
        formatPrice(order.total),
        order.payment,
        status,
        formatTime(order.time),
      ];
    }),
    "No orders yet.");

  fill("activity-table", ["When", "Who", "What"],
    log.slice(0, 100).map((e) => [formatTime(e.time), e.email, e.type]),
    "No activity yet.");
}

function startAdmin() {
  const fromSnap = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const fail = (e) => console.error("Admin could not load data:", e.code || e);

  onSnapshot(collection(db, "users"), (snap) => { users = fromSnap(snap); showAdmin(); }, fail);
  onSnapshot(query(collection(db, "orders"), orderBy("time", "desc")), (snap) => { orders = fromSnap(snap); showAdmin(); }, fail);
  onSnapshot(query(collection(db, "activity"), orderBy("time", "desc"), limit(500)), (snap) => { log = fromSnap(snap); showAdmin(); }, fail);

  document.getElementById("clear-log").addEventListener("click", async () => {
    if (!confirm("Clear the whole activity log?")) return;
    const snap = await getDocs(collection(db, "activity"));
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  });
}

// Only admins may see this page. Firestore rules enforce it too, so this is not the only lock.
onAuthStateChanged(auth, async (fbUser) => {
  if (!fbUser) {
    localStorage.setItem("afterLogin", "admin.html");
    location.href = "login.html";
  } else if ((await getRole(fbUser.uid)) !== "admin") {
    location.href = "index.html";
  } else {
    startAdmin();
  }
});
