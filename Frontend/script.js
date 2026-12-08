const appointmentForm = document.getElementById("appointmentForm");
const searchForm = document.getElementById("searchForm");
const formMessage = document.getElementById("formMessage");
const appointmentResults = document.getElementById("appointmentResults");

const STORAGE_KEY = "soglomHayotAppointments";

function getAppointments() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveAppointments(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Bugungi sanadan oldingi kunlarni tanlashni cheklash
const dateInput = document.getElementById("appointmentDate");
const now = new Date();
dateInput.min = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, "0"),
  String(now.getDate()).padStart(2, "0")
].join("-");

// Navbatga yozilish
appointmentForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const appointment = {
    name: document.getElementById("patientName").value.trim(),
    phone: document.getElementById("patientPhone").value.trim(),
    doctor: document.getElementById("doctor").value,
    date: dateInput.value,
    time: document.getElementById("appointmentTime").value,
    complaint: document.getElementById("complaint").value.trim()
  };

  if (
    !appointment.name ||
    !appointment.phone ||
    !appointment.doctor ||
    !appointment.date ||
    !appointment.time
  ) {
    formMessage.textContent = "Iltimos, barcha majburiy maydonlarni to‘ldiring.";
    return;
  }

  if (appointment.date < dateInput.min) {
    formMessage.textContent = "O‘tgan sanani tanlash mumkin emas.";
    return;
  }

  const appointments = getAppointments();
  appointments.push(appointment);
  saveAppointments(appointments);

  formMessage.textContent = "Demo navbatingiz muvaffaqiyatli saqlandi!";
  appointmentForm.reset();
});

// Telefon raqami orqali navbatni tekshirish
searchForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const phone = document.getElementById("searchPhone").value.trim();
  const appointments = getAppointments();

  const found = appointments.filter(item => item.phone === phone);

  appointmentResults.replaceChildren();

  if (found.length === 0) {
    appointmentResults.textContent = "Bu raqam bo‘yicha navbat topilmadi.";
    return;
  }

  found.forEach(item => {
    const card = document.createElement("div");
    card.className = "result-card";

    const name = document.createElement("strong");
    name.textContent = item.name;

    const details = document.createElement("p");
    details.textContent =
      item.doctor + " | " + item.date + " | " + item.time;

    card.append(name, details);
    appointmentResults.appendChild(card);
  });
});
