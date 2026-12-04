const TRANSLATION_API_URL =
  "https://logos-translation.sisifayokoyama.workers.dev";

const CACHE_PREFIX = "logos-translation-v1-";
const FIELD_SEPARATOR = "\n\nLOGOS_FIELD_BREAK_7F3A\n\n";

const pendingTranslations = new Map();

function getCacheKey(wordId, targetLang) {
  return `${CACHE_PREFIX}${wordId}-${targetLang}`;
}

function readCache(wordId, targetLang) {
  try {
    const cached = localStorage.getItem(
      getCacheKey(wordId, targetLang)
    );

    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.warn("Could not read translation cache:", error);
    return null;
  }
}

function writeCache(wordId, targetLang, data) {
  try {
    localStorage.setItem(
      getCacheKey(wordId, targetLang),
      JSON.stringify(data)
    );
  } catch (error) {
    console.warn("Could not save translation cache:", error);
  }
}

export function getCachedWordFields(wordId, targetLang = "JA") {
  return readCache(wordId, targetLang);
}

export async function translateText(text, targetLang) {
  if (!text || !text.trim()) {
    throw new Error("Please enter some text.");
  }

  if (!["EN", "JA"].includes(targetLang)) {
    throw new Error("Unsupported language.");
  }

  const response = await fetch(TRANSLATION_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text,
      targetLang
    })
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("The translation service returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(result.error || "Translation failed.");
  }

  if (!result.translatedText) {
    throw new Error("No translated text was returned.");
  }

  return {
    translatedText: result.translatedText,
    detectedSourceLanguage: result.detectedSourceLanguage
  };
}

export async function translateWordFields(word, targetLang = "JA") {
  const original = {
    meaning: word.meaning,
    feeling: word.feeling,
    context: word.context,
    example: word.example
  };

  if (targetLang === "EN") {
    return original;
  }

  const cached = readCache(word.id, targetLang);

  if (cached) {
    return cached;
  }

  const pendingKey = `${word.id}-${targetLang}`;

  if (pendingTranslations.has(pendingKey)) {
    return pendingTranslations.get(pendingKey);
  }

  const translationPromise = (async () => {
    const fields = [
      word.meaning,
      word.feeling,
      word.context,
      word.example
    ];

    const combinedText = fields.join(FIELD_SEPARATOR);

    try {
      const result = await translateText(combinedText, targetLang);

      const translatedFields = result.translatedText.split(
        FIELD_SEPARATOR
      );

      if (translatedFields.length !== fields.length) {
        throw new Error("Translation field separator was not preserved.");
      }

      const translated = {
        meaning: translatedFields[0].trim(),
        feeling: translatedFields[1].trim(),
        context: translatedFields[2].trim(),
        example: translatedFields[3].trim()
      };

      writeCache(word.id, targetLang, translated);

      return translated;

    } catch (combinedError) {
      console.warn(
        `Combined translation failed for ${word.word}. Trying individual fields.`,
        combinedError
      );

      const translatedValues = await Promise.all(
        fields.map(async (field) => {
          const result = await translateText(field, targetLang);
          return result.translatedText;
        })
      );

      const translated = {
        meaning: translatedValues[0],
        feeling: translatedValues[1],
        context: translatedValues[2],
        example: translatedValues[3]
      };

      writeCache(word.id, targetLang, translated);

      return translated;
    }
  })();

  pendingTranslations.set(pendingKey, translationPromise);

  try {
    return await translationPromise;
  } finally {
    pendingTranslations.delete(pendingKey);
  }
}