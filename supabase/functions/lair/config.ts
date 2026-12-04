// Edit these without touching the logic.

// Heat score weights. Score is capped at 100.
export const HEAT = {
  perVisit: 8,             // each visit after the first
  perActiveMinute: 3,      // minutes of real reading
  maxActiveMinutes: 15,
  pricingMinute: 6,        // minutes on any section whose name contains "option" or "pricing"
  pricingScrollBack: 10,   // scrolled back up to a pricing section
  copy: 6,
  ctaClick: 8,
  forward: 15,
};

// Hot lead triggers ("call now").
export const HOT = { score: 70, visits: 3 };

// Paused-section follow-up: seconds on one section before leaving.
export const PAUSE_SECONDS = 90;

// A visit ends after this long with no heartbeat.
export const VISIT_IDLE_MIN = 30;

// Approval mode. Every automated message is drafted and posted to Slack first.
// Flip to true only when the team trusts the drafts.
export const AUTO_SEND = false;

// Never more than one automated message per viewer per this many hours.
export const MAX_ONE_PER_HOURS = 24;

// Answers to the top questions for each section, used in paused-section follow-ups.
// Keys match data-section names on the page. The team can edit freely.
export const FAQ: Record<string, string> = {
  "option-3-pilot": "On the local practice focus: three of your practices that run their own websites (Skin Spectrum, Surek Plastic Surgery and the Hair & Cosmetic Dermatology Center), we do all the work (website, press, video, Google profiles and directories), and you see weekly screenshots of where AI names each one. If any of the three isn't named by AI within 90 days, we keep working for free. After 90 days it's month to month.",
  "option-2-brand": "On the brand plan: the website rebuild is included, you pick which parts you need, the price is a range we tighten once we see your current contracts, and the first term is six months because that covers the rebuild. After that it's month to month. The 90-day guarantee starts with the six locations AI never names today.",
  "option-1-partner": "On the strategy partnership ($25k a month): your team and vendors keep doing the work, and we bring the monthly AI scorecard, growth map, vendor playbooks and a monthly session with Steve and Aneesh. Three months to start, then month to month.",
  "your-questions": "On the questions you raised: we keep your brand names and tie them together in code, rebuild the website in Option 2, escalate reviews that break Google's rules, map where to grow, and stay exclusive in your markets.",
  "how-ai-picks": "On how AI picks: it checks your website, Google profiles, directories and the news, and names the practice whose facts agree everywhere. That's why the older brand names matter so much.",
  "close": "On next steps: send us the three pilot locations you'd like, or a time to talk it through.",
};
