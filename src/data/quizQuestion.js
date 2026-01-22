const quizQuestion = [
  {
    id: 1,
    dish: 'Ramen',
    question: 'What cuisine is this dish from?',
    options: ['Japanese', 'Korean', 'Chinese', 'Thai'],
    correctAnswer: 'Japanese',
  },
  {
    id: 2,
    dish: 'Moussaka',
    question: 'What cuisine is this dish from?',
    options: ['Greek', 'Turkish', 'Lebanese', 'Italian'],
    correctAnswer: 'Greek',
  },
  {
    id: 3,
    dish: 'Falafel',
    question: 'What cuisine is this dish from?',
    options: ['Middle Eastern', 'Greek', 'Indian', 'Spanish'],
    correctAnswer: 'Middle Eastern',
  },
  {
    id: 4,
    dish: 'Pierogi',
    question: 'What cuisine is this dish from?',
    options: ['Polish', 'Ukrainian', 'Russian', 'German'],
    correctAnswer: 'Polish',
  },
  {
    id: 5,
    dish: 'Bibimbap',
    question: 'What cuisine is this dish from?',
    options: ['Korean', 'Japanese', 'Chinese', 'Vietnamese'],
    correctAnswer: 'Korean',
  },
  {
    id: 6,
    dish: 'Goulash',
    question: 'What cuisine is this dish from?',
    options: ['Hungarian', 'Austrian', 'Czech', 'Romanian'],
    correctAnswer: 'Hungarian',
  },
  {
    id: 7,
    dish: 'Shawarma',
    question: 'What cuisine is this dish from?',
    options: ['Middle Eastern', 'Greek', 'Turkish', 'Moroccan'],
    correctAnswer: 'Middle Eastern',
  },
  {
    id: 8,
    dish: 'Tom Yum',
    question: 'What cuisine is this dish from?',
    options: ['Thai', 'Vietnamese', 'Indonesian', 'Malaysian'],
    correctAnswer: 'Thai',
  },
];

const anagramQuestions= [
  {
    id: 1,
    word: "CARBONARA",
    scrambled: "ROABCANRAA",
    hint: "🍴 Popular Italian pasta dish",
    category: "Dish",
    emoji: "🍝"
  },
  {
    id: 2,
    word: "ITALIAN",
    scrambled: "NAITILA",
    hint: "🌍 European cuisine known for pasta",
    category: "Cuisine",
    emoji: "🇮🇹"
  },
  {
    id: 3,
    word: "CHEESE",
    scrambled: "EECHSE",
    hint: "🧀 Common dairy ingredient",
    category: "Ingredient",
    emoji: "🧀"
  },
  {
    id: 4,
    word: "SUSHI",
    scrambled: "HSIUS",
    hint: "🍣 Japanese rice dish",
    category: "Dish",
    emoji: "🍣"
  },
  {
    id: 5,
    word: "MEXICAN",
    scrambled: "XECANMI",
    hint: "🌮 Known for tacos and burritos",
    category: "Cuisine",
    emoji: "🇲🇽"
  },
  {
    id: 6,
    word: "TOMATO",
    scrambled: "TOAMTO",
    hint: "🍅 Red vegetable used in sauces",
    category: "Ingredient",
    emoji: "🍅"
  },
  {
    id: 7,
    word: "BURGER",
    scrambled: "REBURG",
    hint: "🍔 Classic American sandwich",
    category: "Dish",
    emoji: "🍔"
  },
  {
    id: 8,
    word: "GARLIC",
    scrambled: "CARGIL",
    hint: "🧄 Pungent aromatic bulb",
    category: "Ingredient",
    emoji: "🧄"
  }
];

export { quizQuestion, anagramQuestions };
