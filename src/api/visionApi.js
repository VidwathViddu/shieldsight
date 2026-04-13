 export async function analyzeImage(imageBase64) {
  const API_KEY = "AIzaSyDKSUZ-XIuBTIbas50n4ujyToYko3aU6Gs";
  const response = await fetch(
    `https://vision.googleapis.com/v1/images:annotate?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: [{
          image: { content: imageBase64 },
          features: [{ type: "LABEL_DETECTION", maxResults: 5 }]
        }]
      })
    }
  );
  const data = await response.json();
  return data.responses[0].labelAnnotations;
}
