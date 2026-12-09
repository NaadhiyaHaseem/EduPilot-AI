const express = require("express");
const path = require("path");
require("dotenv").config({
    path: path.join(__dirname, "..", ".env")
});

const OpenAI = require("openai");
const app = express();

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json());

// Display the EduPilot AI website
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "index.html"));
});

app.get("/study-planner.html", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../study-planner.html"), (err) => {
        if (err) {
            console.error("Study Planner error:", err);
            if (!res.headersSent) {
                res.status(err.statusCode || 500).send("Could not load Study Planner.");
            }
        }
    });
});

app.get("/style.css", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "style.css"));
});

app.get("/script.js", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "script.js"));
});

// Connect EduPilot AI to real AI
app.post("/api/chat", async (req, res) => {
    try {
        console.log("Received AI message:", req.body.message);
        const message = req.body.message;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        const response = await client.responses.create({
            model: "gpt-4.1-mini",
            instructions:
                "You are EduPilot AI, a helpful study assistant for Open University of Sri Lanka BSc IT students. Explain concepts clearly and simply. Help with programming, mathematics, exam preparation, assignments, and study planning. Do not invent official university rules or deadlines.",
            input: message
        });

        res.json({
            reply: response.output_text
        });

    } catch (error) {
    console.error("AI error:", error.status || "", error.message);

    res.status(500).json({
        error: error.message || "Unknown AI error"
    });
}
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`EduPilot AI running at http://localhost:${PORT}`);
});