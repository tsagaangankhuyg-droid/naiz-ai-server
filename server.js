const express = require("express");
const app = express();
app.use(express.json());

const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

app.get("/", (req, res) => {
  res.send(`<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Найз AI</title>
<body style="font-family:sans-serif;padding:16px">
<h2>Найз AI</h2>
<div id="log"></div>
<input id="q" placeholder="Асуултаа бич" style="width:70%;padding:10px">
<button onclick="send()" style="padding:10px">Илгээх</button>
<script>
function add(t){const p=document.createElement("p");p.textContent=t;document.getElementById("log").appendChild(p);}
async function send(){
  const q=document.getElementById("q");
  const message=q.value.trim(); if(!message)return;
  add("Чи: "+message); q.value="";
  try{
    const r=await fetch("/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message})});
    const d=await r.json();
    add("Найз: "+(d.reply||d.error));
  }catch(e){add("Холболтын алдаа");}
}
</script>`);
});

app.post("/chat", async (req, res) => {
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: "Чи Найз AI нэртэй туслах. Монголоор хариул." }] },
          contents: [{ role: "user", parts: [{ text: String(req.body.message || "") }] }]
        })
      }
    );
    const data = await r.json();
    if (!r.ok) return res.status(500).json({ error: data.error?.message || "AI алдаа" });
    const reply = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
    res.json({ reply: reply || "Хариу ирсэнгүй" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(process.env.PORT || 3000, () => console.log("Naiz AI ажиллаж байна"));
