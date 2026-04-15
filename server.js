const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const API_KEY = "<your api key>";

app.post("/generate", async (req, res) => {
    const { prompt, model } = req.body;

    try {
        const response = await fetch(
            `https://router.huggingface.co/hf-inference/models/${model}`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    inputs: prompt
                })
            }
        );

        const contentType = response.headers.get("content-type");

        if (contentType && contentType.includes("application/json")) {
            const errorData = await response.json();
            return res.status(500).json(errorData);
        }

        const imageBuffer = await response.arrayBuffer();

        res.set("Content-Type", contentType || "image/png");
        res.send(Buffer.from(imageBuffer));
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});