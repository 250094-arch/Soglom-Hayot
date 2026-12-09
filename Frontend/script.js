const API_URL = "https://soglom-hayot-wo4q.onrender.com/api";

const appointmentForm = document.getElementById("appointmentForm");
const searchForm = document.getElementById("searchForm");
const formMessage = document.getElementById("formMessage");
const appointmentResults = document.getElementById("appointmentResults");

const dateInput = document.getElementById("appointmentDate");
const doctorSelect = document.getElementById("doctor");

// Bugungi sanadan oldingi kunlarni tanlashni cheklash
const now = new Date();

dateInput.min = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, "0"),
  String(now.getDate()).padStart(2, "0")
].join("-");

// MongoDB'dan shifokorlarni olish
async function loadDoctors() {
  try {
    const response = await fetch(`${API_URL}/doctors`);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Shifokorlarni yuklab bo‘lmadi");
    }

    doctorSelect.innerHTML =
      '<option value="">Shifokorni tanlang</option>';

    result.data.forEach(doctor => {
      const option = document.createElement("option");

      option.value = doctor._id;
      option.textContent =
        `${doctor.name} — ${doctor.specialty}`;

      doctorSelect.appendChild(option);
    });

  } catch (error) {
    console.error("Shifokorlar xatosi:", error);
    formMessage.textContent =
      "Shifokorlarni yuklashda xatolik. Serverni tekshiring.";
  }
}

// Navbatga yozilish
appointmentForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const patientName =
    document.getElementById("patientName").value.trim();

  const phone =
    document.getElementById("patientPhone").value.trim();

  const doctorId = doctorSelect.value;
  const date = dateInput.value;

  const time =
    document.getElementById("appointmentTime").value;

  if (!patientName || !phone || !doctorId || !date || !time) {
    formMessage.textContent =
      "Iltimos, barcha majburiy maydonlarni to‘ldiring.";
    return;
  }

  if (date < dateInput.min) {
    formMessage.textContent =
      "O‘tgan sanani tanlash mumkin emas.";
    return;
  }

  try {
    formMessage.textContent = "Navbat saqlanmoqda...";

    const response = await fetch(`${API_URL}/appointments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        patientName,
        phone,
        doctorId,
        date,
        time
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Navbat yaratilmadi");
    }

    formMessage.textContent =
      "Navbatingiz muvaffaqiyatli saqlandi!";

    appointmentForm.reset();
    dateInput.min = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");

  } catch (error) {
    console.error("Navbat yaratish xatosi:", error);

    formMessage.textContent =
      error.message || "Server bilan bog‘lanishda xatolik.";
  }
});

// Telefon raqami orqali navbatni tekshirish
searchForm.addEventListener("submit", async function(event) {
  event.preventDefault();
const appontmentResults = document.getElementById(appointmentResults);
  const phone =
    document.getElementById("searchPhone").value.trim();

  appointmentResults.replaceChildren();
  appointmentResults.textContent = "Navbatlar qidirilmoqda...";

  try {
    const response = await fetch(`${API_URL}/appointments`);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Navbatlarni olishda xatolik");
    }
  const found = result.data.filter(
      item => item.phone === phone
    )

    appointmentResults.replaceChildren();

    if (found.length === 0) {
      appointmentResults.textContent =
        "Bu raqam bo‘yicha navbat topilmadi.";
      return;
    }

    found.forEach(item => {
      const card = document.createElement("div");
      card.className = "result-card";

      const name = document.createElement("strong");
      name.textContent = item.patientName;

      const doctor = item.doctorId
        ? item.doctorId.name
        : "Shifokor ma'lumoti yo‘q";

      const details = document.createElement("p");
      details.textContent =
        `${doctor} | ${new Date(item.date).toLocaleDateString("uz-UZ")} | ${item.time}`;

      const status = document.createElement("p");
      status.textContent = `Holati: ${item.status}`;
const cancelButton = document.createElement("button");
cancelButton.textContent = "Navbatni bekor qilish";
cancelButton.className = "cancel-button";

cancelButton.addEventListener("click", async () => {
  const confirmCancel = confirm("Navbatni bekor qilmoqchimisiz?");

  if (!confirmCancel) return;

  try {
    const response = await fetch(
      `${API_URL}/appointments/${item._id}`,
      { method: "DELETE" }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Bekor qilishda xatolik");
    }

    alert("Navbat bekor qilindi!");
    searchForm.requestSubmit();

  } catch (error) {
    alert(error.message);
  }
});
      card.append(name, details, status, cancelButton);
      appointmentResults.appendChild(card);
    });

  } catch (error) {
    console.error("Qidirish xatosi:", error);

    appointmentResults.textContent =
      "Navbatlarni olishda xatolik. Serverni tekshiring.";
  }
});

// Sahifa ochilganda shifokorlarni yuklash
loadDoctors();
