const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

const mongoose = require("mongoose");

const Doctor = require("./models/Doctor");
const Patient = require("./models/Patient");
const Appointment = require("./models/Appointment");

mongoose.connect(process.env.MONGODB_URI)
    .then(async () => {
        console.log("MongoDB muvaffaqiyatli ulandi!");
        await seedDoctors();
    })
    .catch((error) => {
        console.log("MongoDB xatosi:", error);
    });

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

const doctors = [
    {
        name: "Aliyev Anvar",
        specialty: "Terapevt",
        experience: "10 yil"
    },
    {
        name: "Karimova Dilnoza",
        specialty: "Pediatr",
        experience: "8 yil"
    },
    {
        name: "Rasulov Jamshid",
        specialty: "Kardiolog",
        experience: "12 yil"
    }
];
// Shifokorlarni bazaga boshlang'ich kiritish
async function seedDoctors() {
    try {
        const count = await Doctor.countDocuments();

        if (count === 0) {
            await Doctor.insertMany([
                {
                    name: "Aliyev Anvar",
                    specialty: "Terapevt",
                    experience: "10 yil"
                },
                {
                    name: "Karimova Dilnoza",
                    specialty: "Pediatr",
                    experience: "8 yil"
                },
                {
                    name: "Rasulov Jamshid",
                    specialty: "Kardiolog",
                    experience: "12 yil"
                }
            ]);

            console.log("3 ta shifokor bazaga saqlandi!");
        }
    } catch (error) {
        console.log("Shifokorlarni saqlashda xato:", error);
    }
}
async function seedDoctors() {
    try {
        const count = await Doctor.countDocuments();

        if (count === 0) {
            await Doctor.insertMany(doctors);
            console.log("3 ta shifokor bazaga saqlandi!");
        }
    } catch (error) {
        console.log("Shifokorlarni saqlashda xato:", error);
    }
}
// Shifokorlarni olish
app.get("/api/doctors", async (req, res) => {
    try {
        const doctors = await Doctor.find();

        res.json({
            success: true,
            data: doctors
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Shifokorlarni olishda xatolik"
        });
    }
});

// Bemor navbatini yaratish
app.post("/api/appointments", async (req, res) => {
    try {
        const { patientName, phone, doctorId, date, time } = req.body;

        if (!patientName || !phone || !doctorId || !date || !time) {
            return res.status(400).json({
                success: false,
                message: "Barcha maydonlarni to'ldiring"
            });
        }

        const doctor = await Doctor.findById(doctorId);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Shifokor topilmadi"
            });
        }

        await Patient.findOneAndUpdate(
            { phone },
            { fullName: patientName, phone },
            { upsert: true, new: true, runValidators: true }
        );

        const appointment = await Appointment.create({
            patientName,
            phone,
            doctorId: doctor._id,
            date,
            time
        });

        res.status(201).json({
            success: true,
            message: "Navbat muvaffaqiyatli yaratildi",
            data: appointment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Navbat yaratishda xatolik",
            error: error.message
        });
    }
});

// Barcha navbatlarni olish
app.get("/api/appointments", async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate("doctorId");

        res.json({
            success: true,
            data: appointments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Navbatlarni olishda xatolik"
        });
    }
});

app.delete("/api/appointments/:id", async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndDelete(
            req.params.id
        );

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Navbat topilmadi"
            });
        }

        res.json({
            success: true,
            message: "Navbat bekor qilindi"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Navbatni bekor qilishda xatolik"
        });
    }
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
