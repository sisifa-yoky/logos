import { initializeUser } from "./firebase.js";
import { loadDictionary } from "./dictionary.js";
import { createWordCard } from "./cards.js";
import { discoverWord } from "./discovery.js";

import {
    saveWord,
    removeWord,
    getSavedWords,
    getSavedCustomWords,
    createEntry,
    getEntries,
    deleteEntry
} from "./diary.js";

import {
    translateWordFields,
    getCachedWordFields
} from "./translation.js";

import { t } from "./translations.js";

const wordGrid = document.getElementById("wordGrid");
const savedGrid = document.getElementById("savedGrid");
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");
const savedCount = document.getElementById("savedCount");
const reflectionList = document.getElementById("reflectionList");
const randomButton = document.getElementById("randomButton");
const discoveryNotice = document.getElementById("discoveryNotice");

const discoverView = document.getElementById("discoverView");
const diaryView = document.getElementById("diaryView");

let words = [];
let discoveredWords = [];
let savedCustomWords = [];
let searchTerm = "";
let currentUser = null;
let savedWordIds = [];
let reflections = [];
let isDiscovering = false;

let currentLanguage = localStorage.getItem("logos-language") || "EN";
if (!["EN", "JA"].includes(currentLanguage)) currentLanguage = "EN";

function translate(key) {
    return t(key, currentLanguage);
}

function allAvailableWords() {
    return [...discoveredWords, ...savedCustomWords, ...words];
}

function applyInterfaceLanguage() {
document.documentElement.lang = currentLanguage === "JA" ? "ja" : "en";

document.querySelectorAll("[data-i18n]").forEach(element => {
    element.innerHTML = translate(element.dataset.i18n);
});

document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
    element.placeholder = translate(element.dataset.i18nPlaceholder);
});

document.querySelectorAll("[data-i18n-aria]").forEach(element => {
    element.setAttribute("aria-label", translate(element.dataset.i18nAria));
});

document.querySelectorAll(".language-button").forEach(button => {
    const active = button.dataset.language === currentLanguage;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
});

    if (!isDiscovering) {
        randomButton.textContent = currentLanguage === "JA" ? "新しい言葉 ↗" : "NEW WORDS ↗";
    }
}

function renderWords(container, wordList) {
    container.replaceChildren();
    wordList.forEach(word => {
    container.appendChild(createWordCard(word, savedWordIds, currentLanguage));
    });
}

function getSearchableText(word) {
    const original = [
    word.word, word.native, word.language, word.meaning,
    word.feeling, word.context, word.example,
    ...(word.categories || [])
    ];

    const translated = currentLanguage === "JA"
    ? getCachedWordFields(word.id, "JA")
    : null;

    return [...original, ...Object.values(translated || {})]
    .join(" ")
    .toLowerCase();
}

function getFilteredWords() {
    return allAvailableWords().filter(word =>
    getSearchableText(word).includes(searchTerm.toLowerCase())
    );
}

function renderDiscover() {
    const filtered = getFilteredWords();
    renderWords(wordGrid, filtered);
    emptyState.classList.toggle("hidden", filtered.length !== 0);
    wordGrid.classList.toggle("hidden", filtered.length === 0);
}

function renderDiary() {
    const savedEntries = allAvailableWords().filter(word =>
    savedWordIds.includes(word.id)
    );

    renderWords(savedGrid, savedEntries);
    savedCount.textContent = translate("savedCount").replace("{count}", savedEntries.length);
    renderReflections();
}

function formatDate(timestamp) {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString(currentLanguage === "JA" ? "ja-JP" : "en-US");
}

function renderReflections() {
    reflectionList.replaceChildren();

    reflections.forEach(entry => {
    const article = document.createElement("article");
    article.className = "reflection-entry";

    const title = document.createElement("h3");
    title.textContent = entry.title;

    const date = document.createElement("span");
    date.className = "reflection-date";
    date.textContent = formatDate(entry.createdAt);

    const content = document.createElement("p");
    content.textContent = entry.text;

    const remove = document.createElement("button");
    remove.className = "delete-reflection";
    remove.type = "button";
    remove.textContent = translate("delete");

    remove.addEventListener("click", async () => {
        try {
        await deleteEntry(currentUser.uid, entry.id);
        reflections = reflections.filter(item => item.id !== entry.id);
        renderReflections();
        } catch (error) {
        console.error("Could not delete reflection:", error);
        }
    });

    article.append(title, date, content, remove);
    reflectionList.appendChild(article);
    });
}

function showView(destination) {
    document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.view === destination);
    });

    discoverView.classList.toggle("active", destination === "discover");
    diaryView.classList.toggle("active", destination === "diary");

    if (destination === "diary") renderDiary();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", () => showView(button.dataset.view));
});

async function changeLanguage(language) {
    if (!["EN", "JA"].includes(language) || language === currentLanguage) return;

    currentLanguage = language;
    localStorage.setItem("logos-language", language);
    applyInterfaceLanguage();
    renderDiscover();

    if (diaryView.classList.contains("active")) renderDiary();

    if (language === "JA") {
    try {
        await Promise.all(words.map(word => translateWordFields(word, "JA")));
        renderDiscover();
        if (diaryView.classList.contains("active")) renderDiary();
    } catch (error) {
        console.error("Translation preload failed:", error);
    }
    }
}

document.querySelectorAll(".language-button").forEach(button => {
    button.addEventListener("click", () => changeLanguage(button.dataset.language));
});

searchInput.addEventListener("input", () => {
    searchTerm = searchInput.value.trim();
    renderDiscover();
});

document.getElementById("clearSearch").addEventListener("click", () => {
    searchInput.value = "";
    searchTerm = "";
    renderDiscover();
});

async function surpriseMe() {
    if (isDiscovering) return;

    isDiscovering = true;
    randomButton.disabled = true;
    randomButton.textContent = currentLanguage === "JA" ? "言葉を探しています..." : "Finding a word...";
    discoveryNotice.classList.remove("hidden");
    discoveryNotice.textContent = currentLanguage === "JA"
    ? "新しい言葉を探しています..."
    : "Looking for a word you might not know...";

    try {
    const avoid = allAvailableWords().map(word => word.word);
    const word = await discoverWord(avoid);
    discoveredWords.unshift(word);

    searchTerm = "";
    searchInput.value = "";
    renderDiscover();

    discoveryNotice.textContent = currentLanguage === "JA"
        ? "AIによる発見です。保存する前に、意味や文化的背景を確認してください。"
        : "An AI-generated discovery. Review its meaning and cultural context before saving it.";

    const card = wordGrid.querySelector(`[data-id="${word.id}"]`);
    if (card) {
        card.classList.add("flipped");
        card.dispatchEvent(new Event("wordcard:open"));
        card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    } catch (error) {
    discoveryNotice.textContent = currentLanguage === "JA"
        ? "言葉を見つけられませんでした。もう一度お試しください。"
        : error.message || "Couldn't discover a word. Please try again.";
    console.error("AI discovery failed:", error);
    } finally {
    isDiscovering = false;
    randomButton.disabled = false;
    randomButton.textContent = currentLanguage === "JA" ? "新しい言葉 ↗" : "NEW WORDS ↗";
    }
}

randomButton.addEventListener("click", surpriseMe);

document.addEventListener("click", async event => {
    const button = event.target.closest(".bookmark-button");
    if (!button || !currentUser) return;

    const wordId = button.dataset.save;
    const word = allAvailableWords().find(item => item.id === wordId);
    if (!wordId) return;

    button.disabled = true;

    try {
    if (savedWordIds.includes(wordId)) {
        await removeWord(currentUser.uid, wordId);
        savedWordIds = savedWordIds.filter(id => id !== wordId);
        savedCustomWords = savedCustomWords.filter(item => item.id !== wordId);
    } else {
        await saveWord(currentUser.uid, wordId, word?.isAI ? word : null);
        savedWordIds.push(wordId);
        if (word?.isAI) savedCustomWords.push(word);
    }

    renderDiscover();
    if (diaryView.classList.contains("active")) renderDiary();
    } catch (error) {
    console.error("Bookmark error:", error);
    } finally {
    button.disabled = false;
    }
});

document.getElementById("saveReflection").addEventListener("click", async () => {
    const titleInput = document.getElementById("reflectionTitle");
    const textInput = document.getElementById("reflectionText");
    const title = titleInput.value.trim();
    const text = textInput.value.trim();

    if (!text) {
    textInput.focus();
    return;
    }
    if (!currentUser) return;

    const button = document.getElementById("saveReflection");
    button.disabled = true;

    try {
    await createEntry(currentUser.uid, title || translate("untitledThought"), text);
    reflections = await getEntries(currentUser.uid);
    titleInput.value = "";
    textInput.value = "";
    renderReflections();
    } catch (error) {
    console.error("Could not save reflection:", error);
    } finally {
    button.disabled = false;
    }
});

async function preloadCurrentLanguage() {
    if (currentLanguage !== "JA") return;
    try {
    await Promise.all(words.map(word => translateWordFields(word, "JA")));
    } catch (error) {
    console.error("Could not preload translations:", error);
    }
}

async function startApp() {
    try {
    applyInterfaceLanguage();
    currentUser = await initializeUser();
    words = await loadDictionary();

    const [saved, entries, customWords] = await Promise.all([
        getSavedWords(currentUser.uid),
        getEntries(currentUser.uid),
        getSavedCustomWords(currentUser.uid)
    ]);

    savedWordIds = saved;
    reflections = entries;
    savedCustomWords = customWords;

    renderDiscover();
    await preloadCurrentLanguage();
    renderDiscover();

    console.log("LOGOS is ready!");
    } catch (error) {
    console.error("LOGOS initialization failed:", error);
    }
}

startApp();
