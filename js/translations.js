const translations = {
  EN: {
    discover: "Discover",
    diary: "My diary",
    headerNote: "A collection of human experience",

    eyebrow: "THE HUMAN EXPERIENCE, IN WORDS",
    headline: 'Some feelings deserve<br><em>their own word.</em>',
    introDescription:
      "A collection of words from around the world for things we feel, but don't quite know how to say.",

    searchPlaceholder: "Search a word, feeling or language...",
    clearSearch: "Clear search",

    allWords: "All words",
    longing: "Longing",
    belonging: "Belonging",
    existence: "Existence",
    relationships: "Relationships",
    humanNature: "Human nature",
    everydayMoments: "Everyday moments",
    surpriseMe: "↗ Surprise me",

    resultsLabel: "A LITTLE SOMETHING FOR EVERYONE",
    emptyTitle: "Not quite the word?",
    emptyDescription: "Try another feeling, language or expression.",

    diaryEyebrow: "A SPACE OF YOUR OWN",
    diaryHeadline: 'My <em>diary.</em>',
    diaryDescription:
      "Words you've kept, thoughts you've written, and things you don't want to forget.",

    savedWords: "Saved words",
    reflections: "Reflections",
    reflectionLabel: "A thought, a memory, a feeling.",
    reflectionTitlePlaceholder: "Give this entry a title...",
    reflectionTextPlaceholder: "Write whatever comes to mind...",
    saveReflection: "Keep this thought ↗",

    wordCount: "{count} words",
    savedCount: "{count} words",
    untitledThought: "Untitled thought",
    delete: "Delete",

    theFeeling: "THE FEELING",
    context: "A LITTLE CONTEXT",
    inASentence: "IN A SENTENCE",
    saveWord: "♡ Save this word",
    savedWord: "♥ Saved to diary",
    closeCard: "Close card",

    noun: "Noun",
    aestheticConcept: "Aesthetic concept",

    languageJapanese: "Japanese",
    languagePortuguese: "Portuguese",
    languageWelsh: "Welsh",
    languageGerman: "German"
  },

  JA: {
    discover: "言葉を探す",
    diary: "わたしの日記",
    headerNote: "人間の経験を集めた場所",

    eyebrow: "言葉でたどる、人間の経験",
    headline: 'どんな気持ちにも、<br><em>その気持ちの言葉がある。</em>',
    introDescription:
      "世界のさまざまな言語から、感じているのにうまく言葉にできないことを表す言葉を集めました。",

    searchPlaceholder: "言葉、気持ち、言語から探す...",
    clearSearch: "検索をクリア",

    allWords: "すべて",
    longing: "恋しさ・憧れ",
    belonging: "居場所",
    existence: "存在",
    relationships: "人との関係",
    humanNature: "人間らしさ",
    everydayMoments: "日常のひととき",
    surpriseMe: "↗ ひとつ選んで",

    resultsLabel: "あなたに届く言葉がありますように",
    emptyTitle: "ぴったりの言葉が見つからない？",
    emptyDescription: "別の気持ちや言語で探してみてください。",

    diaryEyebrow: "自分だけの場所",
    diaryHeadline: 'わたしの<em>日記。</em>',
    diaryDescription:
      "心に留めておきたい言葉、書き残した思い、忘れたくないこと。",

    savedWords: "保存した言葉",
    reflections: "思いの記録",
    reflectionLabel: "考えたこと、思い出、気持ち。",
    reflectionTitlePlaceholder: "タイトルをつける...",
    reflectionTextPlaceholder: "思いついたことを自由に書いてください...",
    saveReflection: "この思いを残す ↗",

    wordCount: "{count} 件",
    savedCount: "{count} 件",
    untitledThought: "タイトルなし",
    delete: "削除",

    theFeeling: "その言葉が表す気持ち",
    context: "言葉の背景",
    inASentence: "例文",
    saveWord: "♡ この言葉を保存",
    savedWord: "♥ 日記に保存済み",
    closeCard: "カードを閉じる",

    noun: "名詞",
    aestheticConcept: "美意識・概念",

    languageJapanese: "日本語",
    languagePortuguese: "ポルトガル語",
    languageWelsh: "ウェールズ語",
    languageGerman: "ドイツ語"
  }
};

export function t(key, language = "EN") {
  return translations[language]?.[key] ??
    translations.EN[key] ??
    key;
}

export function getLanguageName(language, interfaceLanguage = "EN") {
  const key = {
    Japanese: "languageJapanese",
    Portuguese: "languagePortuguese",
    Welsh: "languageWelsh",
    German: "languageGerman"
  }[language];

  return key ? t(key, interfaceLanguage) : language;
}