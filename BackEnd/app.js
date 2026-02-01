const express = require('express');
const {nanoid} = require('nanoid');
const cors = require('cors');
const path = require('path');


const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "../FrontEnd")));
app.use(cors());
const urlDB = {};

function isUrlValid(url) {
    const urlRegex = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
    return urlRegex.test(url);
}

app.post("/api/shortL", (req, res) => {
    const {url} = req.body;
    if(!url) {
        return res.status(400).json({error: "URL is required"});
    }
    if(!isUrlValid(url)) {
        return res.status(400).json({error: "Invalid URL format"});
    }
    const shortCode = nanoid(6);
    const shorturl = `http://localhost:${port}/api/${shortCode}`;
    urlDB[shortCode] = {
        shortCode,
        shorturl,
        url,
        clickCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
    res.status(201).json({shortCode, url: shorturl});
})

app.get("/api/:shortCode", (req, res) => {
    const {shortCode} = req.params;
    const urlData = urlDB[shortCode];
    if(!urlData) return res.status(404).json({error: "Short URL not found"});
    urlData.clickCount++;
    res.status(302).redirect(urlData.url);
})

app.put("/api/:shortCode", (req, res) => {
    const {shortCode} = req.params;
    const {newUrl} = req.body;
    if(!newUrl) {
        return res.status(400).json({error: "New URL is required"});
    }
    if(!isUrlValid(newUrl)) {
        return res.status(400).json({error: "Invalid URL format"});
    }
    const urlData = urlDB[shortCode];
    if(!urlData) return res.status(404).json({error: "Short URL not found"});
    urlData.url = newUrl;
    urlData.updatedAt = new Date().toISOString();
    res.status(200).json({shortCode, url: urlData.url});
})

app.delete("/api/:shortCode", (req, res) => {
    const {shortCode} = req.params;
    const urlData = urlDB[shortCode];
    if(!urlData) return res.status(404).json({error: "Short URL not found"});
    delete urlDB[shortCode];
    res.status(200).json({message: "Short URL deleted"});
})

app.get("/api/stats/:shortCode", (req, res) => {
    const {shortCode} = req.params;
    const urlData = urlDB[shortCode];
    if(!urlData) {
        return res.status(404).json({error: "Short URL not found"});
    }
    res.status(200).json({
        shortCode,
        url: urlData.url,
        clickCount: urlData.clickCount,
        createdAt: urlData.createdAt,
        updatedAt: urlData.updatedAt,
    });
})

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
})