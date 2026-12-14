// SAMPLE catalogue. All prices and stock flags are made up. Replace them before selling.

// Sample taka rate for one unit of each card currency.
const RATES = { USD: 140, GBP: 180, INR: 1.6, TRY: 3.6 };
const SIGNS = { USD: "$", GBP: "£", INR: "₹", TRY: "TL " };

const CATEGORIES = {
  giftcard: "Gift cards",
  topup: "Game top-up",
  key: "Game keys",
  subscription: "Subscriptions"
};

const REDEEM = {
  Apple: "Open the App Store, tap your picture, choose Redeem gift card and enter the code.",
  Steam: "In Steam, open Games, choose Redeem a Steam wallet code and enter it.",
  PlayStation: "Open PlayStation Store, choose Redeem code and enter it.",
  "Google Play": "Open the Play Store, tap your picture, choose Payments and subscriptions, then Redeem code.",
  Netflix: "Sign in to Netflix, open the gift card redeem page and enter the code.",
  Xbox: "Sign in at redeem.microsoft.com and enter the code."
};

const options = (rows) => rows.map(([label, price, was, out]) => ({ label, price, was, out: !!out }));

// Gift card: values are in the card's own currency. "outValues" are sold out, "deal" gets a discount.
function card(id, brand, region, currency, values, color, extra = {}) {
  const { outValues = [], deal } = extra;
  return {
    id, brand, region, color, cat: "giftcard",
    name: `${brand} gift card`,
    about: `Adds balance to a ${brand} account registered in this region: ${region}.`,
    redeem: REDEEM[brand] || `Sign in to your ${brand} account, open the redeem page and enter the code.`,
    options: values.map((value) => {
      const price = Math.round(value * RATES[currency] / 10) * 10;
      const off = value === deal ? Math.round(price * 0.03 / 10) * 10 : 0;
      return {
        label: SIGNS[currency] + value,
        price: price - off,
        was: off ? price : undefined,
        out: outValues.includes(value)
      };
    })
  };
}

function item(id, cat, brand, name, region, color, about, redeem, rows) {
  return { id, cat, brand, name, region, color, about, redeem, options: options(rows) };
}

const topup = (id, brand, name, region, color, rows) =>
  item(id, "topup", brand, name, region, color,
    `${name} added directly to your game account.`,
    "No code needed. Enter your player ID when you order and the top-up goes to that account.", rows);

const gameKey = (id, brand, name, color, redeem, price, was) =>
  item(id, "key", brand, name, "Global", color,
    `PC key for ${name}.`, redeem, [["Standard edition", price, was]]);

const plan = (id, brand, name, region, color, about, rows) =>
  item(id, "subscription", brand, name, region, color, about,
    "We email you the code or activation steps after your payment is checked.", rows);

const PRODUCTS = [
  card("apple-us", "Apple", "USA", "USD", [2, 5, 10, 15, 25, 50, 100], "#2b2b33", { outValues: [100], deal: 25 }),
  card("steam-us", "Steam", "USA", "USD", [5, 10, 20, 30, 50], "#1b3a5c", { deal: 20 }),
  card("psn-us", "PlayStation", "USA", "USD", [10, 25, 50, 100], "#1d4ed8"),
  card("googleplay-us", "Google Play", "USA", "USD", [5, 10, 25, 50], "#14705a"),
  card("netflix-us", "Netflix", "USA", "USD", [15, 25, 30, 50], "#a8141c", { deal: 30 }),
  card("xbox-us", "Xbox", "USA", "USD", [5, 10, 25, 50], "#2f7d32"),
  card("amazon-us", "Amazon", "USA", "USD", [5, 10, 25, 50], "#9a5800"),
  card("roblox-us", "Roblox", "USA", "USD", [5, 10, 25, 50], "#4a4a55", { deal: 10 }),
  card("nintendo-us", "Nintendo", "USA", "USD", [10, 20, 35, 50], "#c4232b", { outValues: [35] }),
  card("blizzard-us", "Blizzard", "USA", "USD", [5, 20, 50], "#0a5f9e"),
  card("razer-global", "Razer Gold", "Global", "USD", [5, 10, 20, 50], "#2e6b12"),
  card("apple-uk", "Apple", "UK", "GBP", [5, 10, 25], "#2b2b33"),
  card("apple-in", "Apple", "India", "INR", [100, 500, 1000], "#2b2b33"),
  card("apple-tr", "Apple", "Turkey", "TRY", [50, 100, 250], "#2b2b33", { outValues: [250] }),
  card("steam-in", "Steam", "India", "INR", [250, 500, 1000], "#1b3a5c"),
  card("steam-tr", "Steam", "Turkey", "TRY", [50, 100, 200], "#1b3a5c"),
  card("psn-uk", "PlayStation", "UK", "GBP", [10, 25, 50], "#1d4ed8"),
  card("psn-tr", "PlayStation", "Turkey", "TRY", [250, 500, 1000], "#1d4ed8"),
  card("psn-in", "PlayStation", "India", "INR", [1000, 2000, 3000], "#1d4ed8"),
  card("netflix-tr", "Netflix", "Turkey", "TRY", [100, 250, 500], "#a8141c"),

  topup("pubg", "PUBG Mobile", "PUBG Mobile UC", "Global", "#7a5c12",
    [["60 UC", 140], ["325 UC", 690, 700], ["660 UC", 1370], ["1800 UC", 3420], ["3850 UC", 6800], ["8100 UC", 13500]]),
  topup("freefire", "Free Fire", "Free Fire diamonds", "Bangladesh", "#a8480a",
    [["25 diamonds", 30], ["115 diamonds", 95], ["240 diamonds", 180], ["610 diamonds", 440], ["1240 diamonds", 880]]),
  topup("mlbb", "Mobile Legends", "Mobile Legends diamonds", "Global", "#1e4f8f",
    [["86 diamonds", 190], ["172 diamonds", 370], ["257 diamonds", 550], ["706 diamonds", 1480]]),
  topup("genshin", "Genshin Impact", "Genshin Impact crystals", "Global", "#3f5f82",
    [["60 crystals", 140], ["330 crystals", 690], ["1090 crystals", 2100], ["2240 crystals", 4200, undefined, true]]),
  topup("codm", "Call of Duty", "Call of Duty Mobile points", "Global", "#3d4a2a",
    [["80 CP", 140], ["420 CP", 690], ["880 CP", 1380]]),

  gameKey("gtav", "Rockstar", "GTA V Enhanced", "#2f6b3a", "Activate the key in Rockstar Games Launcher.", 1850, 2000),
  gameKey("rdr2", "Rockstar", "Red Dead Redemption 2", "#8f1d1d", "Activate the key in Rockstar Games Launcher.", 2900),
  gameKey("minecraft", "Microsoft", "Minecraft Java and Bedrock", "#4f6f24", "Sign in at redeem.microsoft.com and enter the key.", 3600),
  gameKey("eafc", "EA", "EA Sports FC", "#0f6b64", "Activate the key in the EA app.", 4800),
  gameKey("forza", "Xbox", "Forza Horizon 5", "#9d2f6b", "Sign in at redeem.microsoft.com and enter the key.", 4200),

  plan("youtube", "YouTube", "YouTube Premium", "USA", "#b3101c", "Ad-free YouTube and YouTube Music.",
    [["1 month", 1900], ["3 months", 5500], ["12 months", 19500, undefined, true]]),
  plan("spotify", "Spotify", "Spotify Premium", "USA", "#137a39", "Music without ads, with offline listening.",
    [["1 month", 1600], ["3 months", 4650], ["6 months", 9100]]),
  plan("googleone", "Google", "Google One storage", "Bangladesh", "#2563a8", "Extra storage for Drive, Photos and Gmail.",
    [["100 GB, 1 year", 2400], ["200 GB, 1 year", 3600]]),
  plan("microsoft365", "Microsoft", "Microsoft 365", "Global", "#b8440f", "Word, Excel, PowerPoint and cloud storage.",
    [["Personal, 1 year", 8900], ["Family, 1 year", 12500]]),
  plan("nordvpn", "NordVPN", "NordVPN", "Global", "#3550c8", "A VPN for safer browsing on public Wi-Fi.",
    [["1 month", 1500], ["1 year", 7800, 8500]]),
  plan("surfshark", "Surfshark", "Surfshark VPN", "Global", "#0f6f78", "A VPN you can use on many devices.",
    [["1 month", 1450], ["1 year", 6900]]),
  plan("crunchyroll", "Crunchyroll", "Crunchyroll Premium", "USA", "#b85207", "Anime without ads.",
    [["1 month", 1150], ["12 months", 11200]]),
  plan("discord", "Discord", "Discord Nitro", "Global", "#4752c4", "Extra features for your Discord account.",
    [["1 month", 1400], ["1 year", 13500]]),
  plan("hoichoi", "Hoichoi", "Hoichoi Premium", "Bangladesh", "#9f1239", "Bangla films and series.",
    [["6 months", 450], ["1 year", 750]])
];

// Logo files in images/logos, matched by product id first, then by brand.
const LOGOS = {
  Apple: "apple.svg", Steam: "steam.svg", PlayStation: "playstation.svg", "Google Play": "googleplay.svg",
  Netflix: "netflix.svg", Xbox: "xbox.svg", Amazon: "amazon.svg", Roblox: "roblox.svg", Nintendo: "nintendo.svg",
  Blizzard: "battledotnet.svg", "Razer Gold": "razer.svg", "PUBG Mobile": "pubg.svg", "Free Fire": "freefire.svg",
  "Mobile Legends": "mlbb.png", "Genshin Impact": "genshin.svg", "Call of Duty": "activision.svg",
  Rockstar: "rockstargames.svg", EA: "ea.svg", Microsoft: "microsoft.svg", minecraft: "minecraft.svg",
  microsoft365: "microsoftoffice.svg", YouTube: "youtube.svg", Spotify: "spotify.svg", Google: "google.svg",
  NordVPN: "nordvpn.svg", Surfshark: "surfshark.svg", Crunchyroll: "crunchyroll.svg", Discord: "discord.svg"
};
// These logos keep their own colors and sit on a white plate.
const PLATE_LOGOS = ["freefire.svg", "mlbb.png", "genshin.svg"];

// Official card art from your supplier: put the file in images/cards and list it here.
// Example: "steam-us": "images/cards/steam-us.jpg"
const CARD_IMAGES = {};

// Payment logos in the footer. Add images/logos/nagad.png and set its file name below.
const PAYMENTS = [
  { name: "bKash", file: "bkash.svg" },
  { name: "Nagad", file: "" },
  { name: "Rocket", file: "rocket.png" },
  { name: "Visa", file: "visa.svg", note: "coming soon" }
];

// SAMPLE REVIEWS: made up to show the layout. Delete them before launch.
const SAMPLE_REVIEWS = [
  { name: "Demo buyer 1", stars: 5, text: "The steps were easy to follow and the region was clearly shown." },
  { name: "Demo buyer 2", stars: 4, text: "Paying with a mobile wallet was simple. I would like more amounts." },
  { name: "Demo buyer 3", stars: 5, text: "I found the game top-up quickly and checked my player ID before paying." }
];
