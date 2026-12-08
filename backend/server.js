const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Asosiy sahifa
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Sog'lom Hayot API ishlayapti!"
    });
});

// Shifokorlar ro'yxati
const doctors = [
    {
        id: 1,
        name: "Aliyev Anvar",
        specialty: "Terapevt",
        experience: "10 yil"
    },
    {
        id: 2,
        name: "Karimova Dilnoza",
        specialty: "Pediatr",
        experience: "8 yil"
    },
    {
        id: 3,
        name: "Rasulov Jamshid",
        specialty: "Kardiolog",
        experience: "12 yil"
    }
];

// Shifokorlarni olish
app.get("/api/doctors", (req, res) => {
    res.json({
        success: true,
        data: doctors
    });
});

// Hozircha vaqtinchalik navbatlar
let appointments = [];
let nextId = 1;

// Bemor navbatini yaratish
app.post("/api/appointments", (req, res) => {
    const { patientName, phone, doctorId, date, time } = req.body;

    if (!patientName || !phone || !doctorId || !date || !time) {
        return res.status(400).json({
            success: false,
            message: "Barcha maydonlarni to'ldiring"
        });
    }

    const doctor = doctors.find(
        item => item.id === Number(doctorId)
    );

    if (!doctor) {
        return res.status(404).json({
            success: false,
            message: "Shifokor topilmadi"
        });
    }

    const appointment = {
        id: nextId++,
        patientName,
        phone,
        doctor,
        date,
        time,
        status: "Kutilmoqda"
    };

    appointments.push(appointment);

    res.status(201).json({
        success: true,
        message: "Navbat muvaffaqiyatli yaratildi",
        data: appointment
    });
});

// Barcha navbatlarni olish
app.get("/api/appointments", (req, res) => {
    res.json({
        success: true,
        data: appointments
    });
});

// Navbatni bekor qilish
app.delete("/api/appointments/:id", (req, res) => {
    const id = Number(req.params.id);

    const exists = appointments.some(item => item.id === id);

    if (!exists) {
        return res.status(404).json({
            success: false,
            message: "Navbat topilmadi"
        });
    }

    appointments = appointments.filter(
        item => item.id !== id
    );

    res.json({
        success: true,
        message: "Navbat bekor qilindi"
    });
});

// Noto'g'ri manzil
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API manzili topilmadi"
    });
});

// Server
app.listen(PORT, () => {
    console.log(`Sog'lom Hayot serveri: http://localhost:${PORT}`);
});
