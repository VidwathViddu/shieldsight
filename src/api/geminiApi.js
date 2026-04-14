export async function explainFlag(assetDetails) {
  const response = await fetch('http://localhost:3001/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ assetDetails })
  });
  const data = await response.json();
  return data.result;
}