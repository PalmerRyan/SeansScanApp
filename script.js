// script.js

// ⚠️ This key will be visible to anyone who views this page's source or opens
// dev tools. If you publish this publicly, expect it to get scraped and abused
// within hours — set a low daily quota / billing cap on this key in Google
// Cloud console so a worst-case scenario costs you $0, not a surprise bill.
const API_KEY = "AQ.Ab8RN6LthP8aR4g_UNN4Os1lBpsgBFaanneogNj5p9UJjUqjuA";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

const video = document.getElementById("camera");
const canvas = document.getElementById("canvas");
const scanBtn = document.getElementById("scanBtn");
const loading = document.getElementById("loading");

navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment" }
})
.then(stream => {
    video.srcObject = stream;
})
.catch(err => {
    alert("Unable to access camera.");
    console.error(err);
});

scanBtn.addEventListener("click", async () => {
    const context = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    const dataUrl = canvas.toDataURL("image/jpeg");
    const base64Data = dataUrl.split(",")[1];

    loading.style.display = "block";
    document.getElementById("itemName").textContent = "Scanning...";
    document.getElementById("itemValue").textContent = "...";
    document.getElementById("confidence").textContent = "...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        {
                            text: `Identify the main object in this image and estimate its resale/market value in USD.
Respond ONLY with raw JSON, no markdown formatting, in this exact shape:
{"item": "string", "value": "string like $25-40", "confidence": "high|medium|low"}`
                        },
                        {
                            inline_data: {
                                mime_type: "image/jpeg",
                                data: base64Data
                            }
                        }
                    ]
                }]
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || "API request failed");
        }

        const rawText = data.candidates[0].content.parts[0].text;
        const cleaned = rawText.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned);

        document.getElementById("itemName").textContent = parsed.item;
        document.getElementById("itemValue").textContent = parsed.value;
        document.getElementById("confidence").textContent = parsed.confidence;
    } catch (err) {
        console.error(err);
        document.getElementById("itemName").textContent = "Error";
        document.getElementById("itemValue").textContent = "-";
        document.getElementById("confidence").textContent = "-";
    } finally {
        loading.style.display = "none";
    }
});
