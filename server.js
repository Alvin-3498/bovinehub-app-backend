const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const { userdatamodel } = require("./models/userdata");
const multer = require("multer");
const GridFsStorage = require("multer-gridfs-storage").GridFsStorage;
const Grid = require("gridfs-stream");
const path = require("path");

const conn = mongoose.createConnection("mongodb+srv://alvinproject332:alvin123@cluster0.s2ugg.mongodb.net/bovinehubDB");
let gfs;

conn.once("open", () => {
    gfs = Grid(conn.db, mongoose.mongo);
    gfs.collection("uploads");
});

// Multer Storage for GridFS
const storage = new GridFsStorage({
    url: "mongodb+srv://alvinproject332:alvin123@cluster0.s2ugg.mongodb.net/bovinehubDB",
    file: (req, file) => {
        return {
            filename: file.fieldname + "-" + Date.now() + path.extname(file.originalname),
            bucketName: "uploads",
        };
    },
});

const upload = multer({ storage });

const app = express();
app.use(cors({
    origin: "http://localhost:5173", // Frontend URL
    credentials: true, // Allow cookies
}));
app.use(express.json());

mongoose.connect("mongodb+srv://alvinproject332:alvin123@cluster0.s2ugg.mongodb.net/bovinehubDB?retryWrites=true&w=majority&appName=Cluster0")

// **Configure Express Session**
app.use(
    session({
        secret: "BovineHub", // Store in .env
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: "mongodb+srv://alvinproject332:alvin123@cluster0.s2ugg.mongodb.net/bovinehubDB",
            ttl: 14 * 24 * 60 * 60, // 14 days session expiry
        }),
        cookie: { secure: false, maxAge: 1000 * 60 * 60 }, // 1 hour
    })
);

const generateHashedPassword = async (pass) => {
    const salt = await bcryptjs.genSalt(10);
    return bcryptjs.hash(pass, salt);
};

app.post("/register", async (req, res) => {
    let input = req.body;
    let HashedPassword = await generateHashedPassword(input.pass);
    input.pass = HashedPassword;
    let userdata = new userdatamodel(input);
    userdata.save();
    res.json({ "status": "Success" });
});

app.post("/login", async (req, res) => {
    let input = req.body;
    userdatamodel.findOne({ "email": req.body.email }).then(response => {
        if (response) {
            bcryptjs.compare(input.pass, response.pass, (error, isMatch) => {
                if (isMatch) {
                    req.session.user = { 
                        id: response._id, 
                        email: response.email, 
                        name: response.fname 
                    };

                    jwt.sign({ email: input.email }, "bovinehub", { expiresIn: "30d" },
                        (error, token) => {
                            if (error) {
                                res.json({ "status": "Unable to generate the token" });
                            } else {
                                res.json({ "status": "Success", "user": req.session.user, "token": token });
                            }
                        });
                } else {
                    res.json({ "status": "Incorrect Password" });
                }
            });
        } else {
            res.json({ "status": "User not found" });
        }
    }).catch(error => res.json({ "status": "Error", "message": error }));
});

// **Session Check Route**
app.get("/session", (req, res) => {
    if (req.session.user) {
        res.json({ "status": "LoggedIn", "user": req.session.user });
    } else {
        res.json({ "status": "NoActiveSession" });
    }
});

// **Logout Route**
app.get("/logout", (req, res) => {
    req.session.destroy();
    res.json({ "status": "LoggedOut" });
});


const Cattle = require("./models/Cattle"); // Import the model

app.post("/upload", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }

        // Get cattle data from frontend
        const { breed, weight, age, health } = req.body;

        // Save cattle data with image ID in MongoDB
        const newCattle = new Cattle({
            breed,
            weight,
            age,
            health,
            imageId: req.file._id, // Store GridFS image ID
        });

        await newCattle.save();
        res.json({ message: "Cattle data saved successfully", cattle: newCattle });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error saving data" });
    }
});


app.listen(8080, () => {
    console.log("Server is running on port 8080");
});
