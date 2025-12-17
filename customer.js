// ===== CUSTOMER.JS (ULTRA SAFE VERSION) =====

document.addEventListener("DOMContentLoaded", function () {

  console.log("Customer JS loaded");

  // ===== AUTH CHECK =====
  const raw = localStorage.getItem("renteasy_user_v2");
  if (!raw) {
    alert("Please login as customer");
    window.location.href = "index.html";
    return;
  }

  const user = JSON.parse(raw);
  console.log("Logged user:", user);

  if (user.role !== "customer") {
    alert("Access denied: Customer only");
    window.location.href = "index.html";
    return;
  }

  // ===== LOGOUT =====
  document.getElementById("logout").onclick = () => {
    localStorage.removeItem("renteasy_user_v2");
    window.location.href = "index.html";
  };

  // ===== DATA =====
  const KEY = "renteasy_list_v2";
  const listings = document.getElementById("listings");
  const summary = document.getElementById("summary");
  const sumName = document.getElementById("sumName");
  const sumRent = document.getElementById("sumRent");
  const sumMobile = document.getElementById("sumMobile");

  let selectedId = null;

  function loadPGs() {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  }

  // ===== RENDER =====
  function render() {
    listings.innerHTML = "";
    const data = loadPGs();

    if (data.length === 0) {
      listings.innerHTML = `<div class="card">No PG added yet.</div>`;
      summary.style.display = "none";
      return;
    }

    data.forEach(pg => {
      const box = document.createElement("div");
      box.className = "pg-box" + (pg.id === selectedId ? " selected" : "");

      box.innerHTML = `
        <div class="pg-img">
          ${pg.thumb ? `<img src="${pg.thumb}">` : "PG"}
        </div>
        <div>
          <div class="pg-title">${pg.title}</div>
          <div class="pg-info">Rent: ₹${pg.price}</div>
          <div class="pg-info">Mobile: ${pg.mobile}</div>
        </div>
      `;

      box.onclick = () => {
        selectedId = pg.id;
        summary.style.display = "block";
        sumName.textContent = pg.title;
        sumRent.textContent = pg.price;
        sumMobile.textContent = pg.mobile;
        render();
      };

      listings.appendChild(box);
    });
  }

  // ===== INITIAL LOAD =====
  render();
});
