 export async function explainFlag(assetDetails) {
  const API_KEY = "AIzaSyBit_eaR7T20_qSrXSQ_2ma0s4Efcs98PM";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: `Explain why this sports media asset is flagged as unauthorized: ${assetDetails}` }]
        }]
      })
    }
  );
  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}
