// ===== OWNER.JS (GUARANTEED WORKING) =====
console.log("owner.js loaded");

document.addEventListener("DOMContentLoaded", function () {

  console.log("DOM fully loaded");

  /* ===== AUTH CHECK ===== */
  const rawUser = localStorage.getItem("renteasy_user_v2");
  if (!rawUser) {
    alert("Please login as owner");
    window.location.href = "index.html";
    return;
  }

  const user = JSON.parse(rawUser);
  if (user.role !== "owner") {
    alert("Owner access only");
    window.location.href = "index.html";
    return;
  }

  /* ===== ELEMENTS ===== */
  const logoutBtn = document.getElementById("logout");
  const saveBtn = document.getElementById("saveBtn");

  // SAFETY CHECK
  if (!logoutBtn || !saveBtn) {
    alert("Button elements not found in HTML");
    return;
  }

  /* ===== LOGOUT (FIXED) ===== */
  logoutBtn.addEventListener("click", function () {
    localStorage.removeItem("renteasy_user_v2");
    window.location.href = "index.html";
  });

  /* ===== STORAGE ===== */
  const KEY = "renteasy_list_v2";

  const title = document.getElementById("title");
  const locationInput = document.getElementById("location");
  const price = document.getElementById("price");
  const type = document.getElementById("type");
  const mobile = document.getElementById("mobile");
  const imageFile = document.getElementById("imageFile");
  const listingsHolder = document.getElementById("listingsHolder");
  const totalPG = document.getElementById("totalPG");
  const avgRent = document.getElementById("avgRent");

  let editId = null;
  let editImage = null;

  function load() {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  /* ===== IMAGE READER ===== */
  function readImage(file, cb) {
    const reader = new FileReader();
    reader.onload = () => cb(reader.result);
    reader.readAsDataURL(file);
  }

  /* ===== SAVE LISTING ===== */
  saveBtn.addEventListener("click", function () {

    if (!title.value || !price.value || !mobile.value) {
      alert("Please fill required fields");
      return;
    }

    const processSave = (img) => {
      const data = load();

      if (editId) {
        const item = data.find(x => x.id === editId);
        Object.assign(item, {
          title: title.value,
          location: locationInput.value,
          price: price.value,
          type: type.value,
          mobile: mobile.value,
          thumb: img
        });
      } else {
        data.unshift({
          id: Date.now(),
          title: title.value,
          location: locationInput.value,
          price: price.value,
          type: type.value,
          mobile: mobile.value,
          thumb: img
        });
      }

      save(data);
      resetForm();
      render();
    };

    if (imageFile.files[0]) {
      readImage(imageFile.files[0], processSave);
    } else {
      processSave(editImage);
    }
  });

  function resetForm() {
    editId = null;
    editImage = null;
    title.value = "";
    locationInput.value = "";
    price.value = "";
    mobile.value = "";
    imageFile.value = "";
  }

  /* ===== RENDER ===== */
  function render() {
    const data = load();
    listingsHolder.innerHTML = "";

    totalPG.textContent = data.length;
    avgRent.textContent = data.length
      ? Math.round(data.reduce((s,p)=>s+Number(p.price),0)/data.length)
      : 0;

    if (!data.length) {
      listingsHolder.innerHTML = `<p class="muted">No listings yet.</p>`;
      return;
    }

    data.forEach(p => {
      const div = document.createElement("div");
      div.className = "owner-box";

      div.innerHTML = `
        <div class="owner-img">${p.thumb ? `<img src="${p.thumb}">` : "PG"}</div>
        <div class="owner-details">
          <div class="owner-title">${p.title}</div>
          <div class="owner-rent">₹ ${p.price} / month</div>
          <div class="owner-meta">📍 ${p.location || "N/A"}</div>
          <div class="owner-meta">📞 ${p.mobile}</div>
        </div>
        <div class="owner-actions">
          <button class="editBtn">Edit</button>
          <button class="removeBtn">Remove</button>
        </div>
      `;

      div.querySelector(".editBtn").onclick = () => {
        editId = p.id;
        editImage = p.thumb;
        title.value = p.title;
        locationInput.value = p.location;
        price.value = p.price;
        type.value = p.type;
        mobile.value = p.mobile;
      };

      div.querySelector(".removeBtn").onclick = () => {
        save(load().filter(x => x.id !== p.id));
        render();
      };

      listingsHolder.appendChild(div);
    });
  }

  render();
});
