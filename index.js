import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import { getDatabase, ref, query, orderByChild, equalTo, get } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-database.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCPa1dOBC8HSLLBGPYz5phpiBwU-GVxpbg",
  authDomain: "buoy-img-report.firebaseapp.com",
  projectId: "buoy-img-report",
  storageBucket: "buoy-img-report.firebasestorage.app",
  messagingSenderId: "143070738352",
  appId: "1:143070738352:web:d0b01ec658416ee7170875",
  databaseURL: "https://buoy-img-report-default-rtdb.asia-southeast1.firebasedatabase.app/"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);


const id_btn = document.querySelector("#image-id-btn");
id_btn.addEventListener("click", () => {
  const id_input = document.querySelector("#image-id-input");
  const id_input_value = id_input.value.trim();
  if (id_input_value) {
    id_input.value = "";
    showIt("image-card", false)
    showIt("loading-indicator", true)
    loadById(id_input_value);
  }else{
    alert("Please enter a valid ID.");
  }
})

const imgEl = document.querySelector(".card-img-top");
const footerEl = document.querySelector(".card-footer");

async function loadById(id) {
  try {
    const snap = await get(ref(db, "/" + id));
    if (!snap.exists()) {
      showIt("loading-indicator", false)
      alert("Invalid ID.");
      imgEl.removeAttribute("src");
      footerEl.textContent = "Captured at: not found";
      return;
    }

    const entry = snap.val();

    // Rotate image clockwise 90 degrees using canvas
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement("canvas");
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext("2d");
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      imgEl.src = canvas.toDataURL("image/jpeg");
    };
    
    img.src = "data:image/jpeg;base64," + entry.image;
    footerEl.textContent = "Captured at: " + entry.timestamp;
    showIt("loading-indicator", false)
    showIt("image-card", true)
  } catch (err) {
    console.error("Error fetching image:", err);
    showIt("loading-indicator", false)
    alert("Error fetching image:", err);
    imgEl.removeAttribute("src");
    footerEl.textContent = "Captured at: error loading";
  }
}


function showIt(el_id, state){
  if(!state){
    document.querySelector(`#${el_id}`).classList.remove("d-flex");
    document.querySelector(`#${el_id}`).classList.add("d-none");
    return
  }

  document.querySelector(`#${el_id}`).classList.remove("d-none");
  document.querySelector(`#${el_id}`).classList.add("d-flex");
}

document.addEventListener("DOMContentLoaded", () => {
  const offcanvasBody = document.querySelector(".offcanvas-body");
  const dbRef = ref(db, "/");

  get(dbRef).then((snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      offcanvasBody.innerHTML = ""; // Clear previous content

      // Convert data to array of {id, timestamp}
      const entries = Object.entries(data).map(([id, entry]) => ({
        id,
        timestamp: entry.timestamp || ""
      }));

      // Sort descending by timestamp
      entries.sort((a, b) => (b.timestamp > a.timestamp ? 1 : b.timestamp < a.timestamp ? -1 : 0));

      entries.forEach(({ id, timestamp }) => {
        const btn = document.createElement("button");
        btn.className = "btn btn-outline-secondary mb-2 w-100";
        btn.innerHTML = `<b>${id}</b><br><small>${timestamp}</small>`;
        btn.addEventListener("click", () => {
          showIt("image-card", false);
          showIt("loading-indicator", true);
          loadById(id);
          // Close the offcanvas
          const offcanvas = document.querySelector(".offcanvas");
          if (offcanvas && typeof bootstrap !== "undefined") {
            const bsOffcanvas = bootstrap.Offcanvas.getOrCreateInstance(offcanvas);
            bsOffcanvas.hide();
          }
        });
        offcanvasBody.appendChild(btn);
      });
    } else {
      offcanvasBody.textContent = "No images found.";
    }
  }).catch((err) => {
    offcanvasBody.textContent = "Error loading IDs.";
    console.error(err);
  });
});