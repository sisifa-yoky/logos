const API_URL =
    "https://logos-discovery.sisifayokoyama.workers.dev";

export async function discoverWord(avoid = []) {
    const response = await fetch(API_URL, {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({ avoid })
});

    const result = await response.json();

if (!response.ok) {
    const errorData = await response.json();
    console.error("Worker error:", errorData);
    throw new Error(errorData.detail || errorData.error);
}

    return result.word;
}