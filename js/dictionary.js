
export async function loadDictionary() {
  try {
    const response = await fetch("./data/words.json");

    if (!response.ok) {
      throw new Error("Could not load the dictionary.");
    }

    return await response.json();

  } catch (error) {
    console.error("Dictionary error:", error);
    return [];
  }
}

