export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.REMOVE_BG_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Не задан REMOVE_BG_API_KEY" });
  }

  try {
    const { imageBase64 } = req.body || {};
    if (!imageBase64) {
      return res.status(400).json({ error: "Нет изображения" });
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const binary = Buffer.from(cleanBase64, "base64");

    const formData = new FormData();
    formData.append("image_file", new Blob([binary], { type: "image/png" }), "input.png");

    const response = await fetch("https://api.removal.ai/3.0/remove", {
      method: "POST",
      headers: {
        "Rm-Token": apiKey
      },
      body: formData
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: errText });
    }

    const arrayBuffer = await response.arrayBuffer();
    const outBase64 = Buffer.from(arrayBuffer).toString("base64");

    return res.status(200).json({
      imageDataUrl: `data:image/png;base64,${outBase64}`
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Ошибка сервера" });
  }
}
