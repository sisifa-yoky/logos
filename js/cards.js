
import { translateWordFields } from "./translation.js";
import { t, getLanguageName } from "./translations.js";

// A much wider palette for words without a strong semantic match.
const WORD_COLORS = [
  "#E84A5F", "#FF6B35", "#F4A340", "#F2C94C",
  "#B7D93D", "#75C94B", "#35BFA0", "#20B8C5",
  "#39A0ED", "#5678D8", "#8064D8", "#AD62C9",
  "#D65AA8", "#F078A5", "#C65D72", "#A87952",
  "#8D9B45", "#4C9B78", "#478CBA", "#6675A8",
  "#E28B5B", "#D5A43C", "#A5B84A", "#45AFA5",
  "#E45B85", "#9672C8", "#5B9FD1", "#D97842",
  "#C64F9A", "#70A94D", "#E6B84B", "#5386C6",
  "#EF765D", "#9B6BBA", "#48B8A2", "#D65F5F",
  "#8FAF38", "#E99B35", "#6C83D5", "#B85EAE"
];

// Specific words get colours chosen to reflect their atmosphere.
const WORD_OVERRIDES = {
  komorebi: "#B8D432",
  saudade: "#D73572",
  hiraeth: "#6598D0",
  fernweh: "#F28C28",
  "wabi-sabi": "#B98245"
};

// Semantic colour families.
// Each family has several shades to prevent repeated colours.
const COLOR_THEMES = [
  {
    words: ["sunlight", "sunshine", "sun", "light", "leaf", "leaves", "tree", "forest", "nature", "green", "spring", "flower", "garden", "komorebi"],
    colors: ["#B8D432", "#8BC34A", "#D0DB42", "#A6C832"]
  },
  {
    words: ["longing", "missing", "absence", "yearning", "nostalgia", "melancholy", "saudade", "grief", "sorrow"],
    colors: ["#D73572", "#C64A91", "#E34F68", "#B94379"]
  },
  {
    words: ["home", "belonging", "homesick", "hiraeth", "familiar", "childhood", "roots"],
    colors: ["#6598D0", "#7B8FC9", "#4CADD0", "#8B9FC2"]
  },
  {
    words: ["travel", "distant", "journey", "adventure", "wander", "faraway", "explore", "fernweh", "discovery"],
    colors: ["#F28C28", "#E9A13B", "#F16B38", "#DDA044"]
  },
  {
    words: ["peace", "imperfection", "simplicity", "quiet", "stillness", "wabi", "sabi", "acceptance"],
    colors: ["#B98245", "#C99B65", "#A77B58", "#D1A66A"]
  },
  {
    words: ["love", "affection", "warmth", "tenderness", "passion", "romance", "heart"],
    colors: ["#F36F61", "#E84A76", "#F28B8B", "#D94E5D"]
  },
  {
    words: ["dream", "imagination", "mystery", "wonder", "magic", "possibility"],
    colors: ["#8965C9", "#A16BCB", "#7459B8", "#B06BC3"]
  },
  {
    words: ["ocean", "water", "sea", "freedom", "wave", "coast", "island"],
    colors: ["#16A6A1", "#28B9C5", "#328FC2", "#38A98B"]
  },
  {
    words: ["joy", "happiness", "hope", "optimism", "sunny", "laughter", "delight"],
    colors: ["#F2C94C", "#F4AD38", "#E9D34A", "#F5B94F"]
  },
  {
    words: ["growth", "renewal", "life", "rebirth", "change", "healing", "beginning"],
    colors: ["#43A879", "#70B84B", "#38A995", "#8BAF45"]
  }
];

function hashString(value) {
  let hash = 0;

  for (const char of String(value)) {
    hash = char.charCodeAt(0) + ((hash << 5) - hash);
  }

  return Math.abs(hash);
}

function getWordColor(word) {
  const name = (word.word || "").toLowerCase().trim();

  // Preserve intentional colours for the original dictionary words.
  if (WORD_OVERRIDES[name]) {
    return WORD_OVERRIDES[name];
  }

  const identifier = word.id || name || "logos";
  const hash = hashString(identifier);

  const text = [
    word.word,
    word.meaning,
    word.feeling,
    word.context,
    ...(word.categories || [])
  ].join(" ").toLowerCase();

  // Score every theme instead of stopping at the first match.
  const scoredThemes = COLOR_THEMES.map(theme => {
    const score = theme.words.reduce((total, keyword) => {
      return total + (text.includes(keyword) ? 1 : 0);
    }, 0);

    return { theme, score };
  });

  const bestScore = Math.max(
    ...scoredThemes.map(item => item.score)
  );

  if (bestScore > 0) {
    const matchingThemes = scoredThemes.filter(
      item => item.score === bestScore
    );

    const selectedTheme =
      matchingThemes[hash % matchingThemes.length].theme;

    const shades = selectedTheme.colors;

    return shades[hash % shades.length];
  }

  // Unmatched words still receive a varied, stable colour.
  return WORD_COLORS[hash % WORD_COLORS.length];
}

function getTextColor(hex) {
  const value = hex.replace("#", "");

  const r = parseInt(value.substring(0, 2), 16);
  const g = parseInt(value.substring(2, 4), 16);
  const b = parseInt(value.substring(4, 6), 16);

  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness > 155 ? "#292725" : "#FFFFFF";
}

export function createWordCard(
  word,
  savedWords = [],
  language = "EN"
) {
  const card = document.createElement("article");
  card.className = "word-card";
  card.dataset.id = word.id;

  const wordColor = getWordColor(word);
  const textColor = getTextColor(wordColor);

  card.style.setProperty("--word-color", wordColor);
  card.style.setProperty("--word-ink", textColor);

  card.innerHTML = `
    <div class="card-inner">
      <div class="card-front">
        <div class="card-front-info">
          <div>
            <h2></h2>
            <p></p>
          </div>
          <span class="card-arrow">↗</span>
        </div>
      </div>

      <div class="card-back">
        <div class="card-back-top">
          <span class="card-language-type"></span>
          <button class="close-card" type="button">×</button>
        </div>

        <div class="card-back-content">
          <p class="card-pronunciation"></p>
          <h2></h2>
          <p class="card-meaning"></p>

          <div class="card-detail">
            <span class="feeling-label"></span>
            <p class="card-feeling"></p>
          </div>

          <div class="card-detail">
            <span class="context-label"></span>
            <p class="card-context"></p>
          </div>

          <div class="card-example">
            <span class="example-label"></span>
            <p class="card-example-text"></p>
          </div>
        </div>

        <button class="bookmark-button" type="button"></button>
      </div>
    </div>
  `;

  const front = card.querySelector(".card-front");
  const back = card.querySelector(".card-back");

  front.querySelector(".card-front-info h2").textContent = word.word;
  front.querySelector(".card-front-info p").textContent =
    word.native || "";

  back.querySelector(".card-pronunciation").textContent =
    word.pronunciation || "";

  back.querySelector(".card-back-content h2").textContent = word.word;

  const languageName = getLanguageName(word.language, language);

  const typeKey = {
    "Noun": "noun",
    "Aesthetic concept": "aestheticConcept"
  }[word.type];

  const typeName = typeKey ? t(typeKey, language) : word.type;

  back.querySelector(".card-language-type").textContent =
    `${languageName} · ${typeName}`;

  back.querySelector(".feeling-label").textContent =
    t("theFeeling", language);

  back.querySelector(".context-label").textContent =
    t("context", language);

  back.querySelector(".example-label").textContent =
    t("inASentence", language);

  const closeButton = back.querySelector(".close-card");

  closeButton.setAttribute(
    "aria-label",
    t("closeCard", language)
  );

  const bookmarkButton = back.querySelector(".bookmark-button");
  bookmarkButton.dataset.save = word.id;

  function updateBookmarkLabel() {
    const saved = savedWords.includes(word.id);

    bookmarkButton.classList.toggle("saved", saved);

    bookmarkButton.textContent = saved
      ? t("savedWord", language)
      : t("saveWord", language);
  }

  updateBookmarkLabel();

  function showOriginalContent() {
    back.querySelector(".card-meaning").textContent = word.meaning;
    back.querySelector(".card-feeling").textContent = word.feeling;
    back.querySelector(".card-context").textContent = word.context;

    back.querySelector(".card-example-text").textContent =
      `“${word.example}”`;
  }

  showOriginalContent();

  async function loadTranslatedContent() {
    if (language !== "JA") return;
    if (card.dataset.translationLoaded === "true") return;
    if (card.dataset.translating === "true") return;

    card.dataset.translating = "true";

    try {
      const translated = await translateWordFields(word, "JA");

      back.querySelector(".card-meaning").textContent =
        translated.meaning;

      back.querySelector(".card-feeling").textContent =
        translated.feeling;

      back.querySelector(".card-context").textContent =
        translated.context;

      back.querySelector(".card-example-text").textContent =
        `“${translated.example}”`;

      card.dataset.translationLoaded = "true";

    } catch (error) {
      console.error("Translation failed:", error);

    } finally {
      card.dataset.translating = "false";
    }
  }

  card.addEventListener("click", event => {
    if (
      event.target.closest(".bookmark-button") ||
      event.target.closest(".close-card")
    ) return;

    card.classList.toggle("flipped");

    if (card.classList.contains("flipped")) {
      loadTranslatedContent();
    }
  });

  card.addEventListener("wordcard:open", loadTranslatedContent);

  closeButton.addEventListener("click", () => {
    card.classList.remove("flipped");
  });

  return card;
}
