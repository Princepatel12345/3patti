// Create Deck
function createDeck() {
  const suits = ["♠", "♥", "♦", "♣"];
  const values = [
    "A",
    "K",
    "Q",
    "J",
    "10",
    "9",
    "8",
    "7",
    "6",
    "5",
    "4",
    "3",
    "2",
  ];
  const deck = [];

  for (const suit of suits) {
    for (const value of values) {
      deck.push(`${value}${suit}`);
    }
  }

  return deck;
}

// Shuffle Deck
function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
}

// Card Value
function getValue(card) {
  const value = card.slice(0, -1);
  if (value === "A") return 14;
  if (value === "K") return 13;
  if (value === "Q") return 12;
  if (value === "J") return 11;
  return Number(value);
}

function isTrail(cards) {
  return cards.every((card) => getValue(card) === getValue(cards[0]));
}

function isPair(cards) {
  const values = cards.map(getValue);
  return new Set(values).size === 2;
}

function getHighCard(cards) {
  return Math.max(...cards.map(getValue));
}

function getRank(cards) {
  if (isTrail(cards)) return 3;
  if (isPair(cards)) return 2;
  return 1;
}

function getSortedValues(cards) {
  return cards.map(getValue).sort((a, b) => b - a);
}

function getPairValue(cards) {
  const counts = cards.reduce((acc, card) => {
    const value = getValue(card);
    acc[value] = (acc[value] || 0) + 1;
    return acc;
  }, {});

  return Number(Object.keys(counts).find((value) => counts[value] === 2));
}

function compareValues(aValues, bValues) {
  for (let i = 0; i < Math.max(aValues.length, bValues.length); i++) {
    if ((aValues[i] ?? 0) !== (bValues[i] ?? 0)) {
      return bValues[i] - aValues[i];
    }
  }
  return 0;
}

function compareHands(a, b) {
  const rankDiff = getRank(b.cards) - getRank(a.cards);
  if (rankDiff !== 0) return rankDiff;

  const rank = getRank(a.cards);
  if (rank === 3) return 0;

  if (rank === 2) {
    const pairDiff = getPairValue(b.cards) - getPairValue(a.cards);
    if (pairDiff !== 0) return pairDiff;
    const aValues = getSortedValues(a.cards).filter(
      (value, index, arr) => arr.indexOf(value) === index,
    );
    const bValues = getSortedValues(b.cards).filter(
      (value, index, arr) => arr.indexOf(value) === index,
    );
    return compareValues(aValues, bValues);
  }

  return compareValues(getSortedValues(a.cards), getSortedValues(b.cards));
}

function findWinner(players) {
  return players.slice().sort(compareHands)[0];
}

function renderCard(card) {
  const suit = card.slice(-1);
  const isRed = suit === "♥" || suit === "♦";
  return `<span class="card ${isRed ? "red" : "black"}">${card}</span>`;
}

function renderPlayer(player) {
  const cards = player.cards.map(renderCard).join("");
  return `
    <div class="player-card">
      <h3>${player.name}</h3>
      <div class="cards">${cards}</div>
      <p style="margin-top: 14px; color: #94a3b8;">Rank: ${rankLabel(player.cards)}</p>
    </div>
  `;
}

function rankLabel(cards) {
  const rank = getRank(cards);
  if (rank === 3) return "Trail";
  if (rank === 2) return "Pair";
  return "High Card";
}

const btn = document.getElementById("dealBtn");
const game = document.getElementById("game");

btn.addEventListener("click", () => {
  const deck = createDeck();
  shuffle(deck);

  const players = [
    { name: "Player 1", cards: [] },
    { name: "Player 2", cards: [] },
    { name: "Player 3", cards: [] },
  ];

  players.forEach((player) => {
    player.cards = [deck.pop(), deck.pop(), deck.pop()];
  });

  const winner = findWinner(players);

  const html = `
    ${players.map(renderPlayer).join("")}
    <div class="result-card">
      <h2>Winner: ${winner.name} 🏆</h2>
      <p>${rankLabel(winner.cards)} wins with ${winner.cards.join(" ")}</p>
    </div>
  `;

  game.innerHTML = html;
});
