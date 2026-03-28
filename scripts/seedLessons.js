// scripts/seedLessons.js
// Run with: node scripts/seedLessons.js
// (Requires firebase-admin and serviceAccountKey.json)

const admin = require("firebase-admin");
const serviceAccount = require("../serviceAccountKey.json"); // Download from Firebase Console

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const lessons = [
  {
    dayNumber: 1,
    title: "Introduction & Setting Your Intention",
    content: `Welcome to Day 1 of your 21-day mentorship journey!\n\nToday, we begin with the most important step — setting a clear intention for what you want to achieve over the next 21 days.\n\n**What is intention-setting?**\nIntention-setting means defining WHY you're here and WHAT you want to transform in your life or career. It's not just a goal; it's a compass.\n\n**Today's Practice:**\n1. Find a quiet place and take 5 deep breaths\n2. Write down 3 things you want to achieve by Day 21\n3. Write down WHY each one matters to you\n4. Read your intentions aloud\n\n**Reflection Questions:**\n- What brought you to this program?\n- What would your life look like if you achieved your goals?\n- What is one belief you need to release to move forward?\n\nRemember: Progress, not perfection. You are exactly where you need to be.`,
  },
  {
    dayNumber: 2,
    title: "Building a Growth Mindset",
    content: `Day 2 — Growth Mindset\n\nYesterday you set your intention. Today, we build the mental foundation for your success.\n\n**Fixed vs. Growth Mindset**\nDr. Carol Dweck's research shows that people with a growth mindset — those who believe abilities can be developed — achieve more than those with a fixed mindset.\n\nFixed mindset says: "I either have it or I don't."\nGrowth mindset says: "I can learn anything with effort and persistence."\n\n**Today's Practice:**\n1. Identify one area where you have a fixed mindset\n2. Rewrite that belief in growth mindset language\n3. Example: "I'm not good at public speaking" → "I'm developing my public speaking skills every day"\n4. Practice your reframed belief 10 times out loud\n\n**Daily Challenge:**\nDo one thing today that feels slightly uncomfortable. Growth lives outside your comfort zone.`,
  },
  {
    dayNumber: 3,
    title: "The Power of Daily Habits",
    content: `Day 3 — Habits & Consistency\n\nSmall daily actions compound into massive results. Today we design your winning habit stack.\n\n**The Science of Habits**\nCharles Duhigg in "The Power of Habit" identifies the habit loop: Cue → Routine → Reward. Understanding this loop lets you design habits intentionally.\n\n**Habit Stacking Formula:**\n"After I [CURRENT HABIT], I will [NEW HABIT]."\n\nExample: "After I brush my teeth in the morning, I will read for 10 minutes."\n\n**Today's Practice:**\n1. List your 3 most consistent daily habits\n2. Attach one new positive habit to each existing one\n3. Set a reminder for each new habit\n4. Track your habits in a notebook or app\n\n**Key Insight:**\nYou don't need massive willpower. You need a smart system. Build the system today.`,
  },
  {
    dayNumber: 4,
    title: "Deep Work & Focus",
    content: `Day 4 — Deep Work\n\nIn a world full of distractions, the ability to focus deeply is your superpower.\n\n**What is Deep Work?**\nCal Newport defines deep work as "professional activities performed in a state of distraction-free concentration that push your cognitive capabilities to their limit."\n\nShallow work is reactive (emails, notifications). Deep work is generative (creating, learning, solving).\n\n**Today's Practice:**\n1. Schedule a 90-minute "deep work block" today\n2. Put your phone in another room\n3. Close all browser tabs except what you need\n4. Work on your most important task with complete focus\n5. After, write down what you accomplished\n\n**Your Deep Work Ritual:**\n- Same time every day\n- Same environment\n- No interruptions\n- A clear objective\n\nStart small: even 30 focused minutes beats 3 distracted hours.`,
  },
  {
    dayNumber: 5,
    title: "Communication & Connection",
    content: `Day 5 — Powerful Communication\n\nYour ability to communicate clearly is a multiplier for everything else you do.\n\n**The 3 Pillars of Great Communication:**\n1. **Clarity** — Say exactly what you mean\n2. **Empathy** — Understand before being understood\n3. **Confidence** — Speak with conviction\n\n**Active Listening Practice:**\nMost people listen to reply, not to understand. Today, practice listening to understand.\n\n- Make eye contact\n- Don't interrupt\n- Paraphrase what you heard: "What I hear you saying is..."\n- Ask a follow-up question\n\n**Today's Practice:**\n1. Have one conversation today with full presence (no phone)\n2. Practice the "pause" — wait 2 seconds before responding\n3. Ask one thoughtful follow-up question in every conversation\n4. Record a 60-second video of yourself speaking about any topic. Watch it back.`,
  },
];

// Add more lessons for days 6–21 programmatically
const additionalTopics = [
  { dayNumber: 6, title: "Time Management Mastery", content: "Master your time, master your life. Today we explore time-blocking, priority matrices, and eliminating time thieves.\n\n**The Eisenhower Matrix:**\n- Urgent & Important → Do it now\n- Important, not urgent → Schedule it\n- Urgent, not important → Delegate it\n- Neither → Eliminate it\n\n**Today's Practice:**\n1. Categorize your top 10 tasks using the matrix\n2. Block your calendar for this week\n3. Identify your 3 biggest time wasters and reduce each by 50%\n4. Set a hard stop time for work each day" },
  { dayNumber: 7, title: "Week 1 Review & Reflection", content: "Congratulations on completing your first week! Today is about reflection and integration.\n\n**Review Questions:**\n1. What was your biggest win this week?\n2. What habit is becoming natural?\n3. Where did you struggle most?\n4. What will you do differently next week?\n\n**Practice:**\nWrite a full-page journal entry answering all 4 questions. Be honest. Growth requires honest self-assessment." },
  { dayNumber: 8, title: "Goal Setting with SMART Framework", content: "Transform vague wishes into concrete, achievable goals using the SMART framework.\n\n**SMART Goals:**\n- Specific: Clearly defined\n- Measurable: Trackable progress\n- Achievable: Realistic but challenging\n- Relevant: Aligned with your values\n- Time-bound: Has a deadline\n\n**Practice:**\nRewrite your Day 1 intentions as SMART goals. For each goal, define: the specific outcome, how you'll measure it, and your deadline." },
  { dayNumber: 9, title: "Emotional Intelligence", content: "EQ (Emotional Intelligence) is often a stronger predictor of success than IQ. Today we develop it.\n\n**The 4 Domains of EQ (Goleman):**\n1. Self-Awareness\n2. Self-Management\n3. Social Awareness\n4. Relationship Management\n\n**Practice:**\nToday, name every emotion you feel as it happens. Don't suppress or amplify — just observe and label. This is the foundation of emotional mastery." },
  { dayNumber: 10, title: "Resilience & Overcoming Setbacks", content: "Resilience is not about avoiding failure — it's about how fast you recover.\n\n**The Resilience Formula:**\nAdversity + Response = Outcome\n\nYou can't control adversity. You CAN control your response.\n\n**Practice:**\nThink of your biggest recent setback. Write:\n1. What happened (facts only)\n2. What you felt\n3. What you learned\n4. How you'll respond differently next time\n\nThis transforms setbacks into stepping stones." },
  { dayNumber: 11, title: "Leadership Fundamentals", content: "Leadership is not a title — it's a choice. Today we explore the fundamentals of leading yourself and others.\n\n**Key Leadership Principles:**\n1. Lead by example\n2. Take responsibility\n3. Develop others\n4. Communicate vision\n5. Make decisions under uncertainty\n\n**Practice:**\nIdentify one area in your life where you've been waiting for someone else to lead. Step up and take ownership of it today." },
  { dayNumber: 12, title: "Financial Literacy Basics", content: "Financial freedom is freedom. Today we build the foundation.\n\n**Core Concepts:**\n- Income vs. Wealth\n- Assets vs. Liabilities\n- The 50/30/20 rule: 50% needs, 30% wants, 20% savings\n- Compound interest — the 8th wonder of the world\n\n**Practice:**\nCreate a simple monthly budget. Track every expense this week. Identify one expense you can reduce or eliminate." },
  { dayNumber: 13, title: "Personal Branding", content: "Your personal brand is what people say about you when you're not in the room.\n\n**Building Your Brand:**\n1. Define your unique value proposition\n2. Be consistent across platforms\n3. Share your expertise generously\n4. Build genuine relationships\n\n**Practice:**\nWrite your personal brand statement: 'I help [WHO] achieve [WHAT] through [HOW].' Then audit your LinkedIn or social media profiles against this statement." },
  { dayNumber: 14, title: "Week 2 Reflection & Momentum", content: "Two weeks complete! You're in the home stretch. Reflect on your journey so far.\n\n**Reflection Exercise:**\n1. Compare yourself today to Day 1. What has changed?\n2. Which lesson impacted you most?\n3. What skill are you developing the fastest?\n4. Write a letter of encouragement to yourself for the final week.\n\n**Practice:**\nShare one insight from your journey with someone you trust. Teaching reinforces learning." },
  { dayNumber: 15, title: "Health & High Performance", content: "Your body is your vehicle for success. Peak performance requires peak health.\n\n**The High-Performance Health Stack:**\n1. Sleep: 7–9 hours, non-negotiable\n2. Exercise: 30 minutes daily minimum\n3. Nutrition: Fuel, not just food\n4. Hydration: 2–3 liters of water daily\n5. Recovery: Rest is not laziness\n\n**Practice:**\nAudit your health habits. Choose ONE area to improve immediately. Small consistent improvement beats occasional perfection." },
  { dayNumber: 16, title: "Strategic Networking", content: "Your network is your net worth. Today we build genuine, strategic connections.\n\n**Networking Principles:**\n1. Give before you take\n2. Be genuinely curious about others\n3. Follow up consistently\n4. Add value in every interaction\n\n**Practice:**\nReach out to 3 people you haven't spoken to in 6+ months. Not to ask for anything — just to reconnect and add value." },
  { dayNumber: 17, title: "Creativity & Innovation", content: "Creativity is not a talent — it's a practice. Today we unlock yours.\n\n**Creativity Techniques:**\n1. Brainstorming: No judgment, maximum ideas\n2. Mind mapping: Connect ideas visually\n3. The SCAMPER method: Substitute, Combine, Adapt, Modify, Put to other uses, Eliminate, Reverse\n\n**Practice:**\nPick one problem in your life or work. Spend 10 minutes brainstorming every possible solution — no matter how wild. Then review and find hidden gems." },
  { dayNumber: 18, title: "Discipline Over Motivation", content: "Motivation is a feeling. Discipline is a decision. Today we choose discipline.\n\n**The Truth About Motivation:**\nMotivation is unreliable. It comes and goes. The most successful people don't wait for motivation — they act first, and motivation often follows action.\n\n**Building Discipline:**\n1. Commit publicly\n2. Remove decision fatigue (automate good choices)\n3. Track your behavior\n4. Celebrate consistency, not just outcomes\n\n**Practice:**\nIdentify the one habit you've been inconsistent with. Commit to a 7-day streak starting today." },
  { dayNumber: 19, title: "Negotiation & Influence", content: "Everything in life is a negotiation. Today we master the art.\n\n**Negotiation Fundamentals:**\n1. Know your BATNA (Best Alternative To a Negotiated Agreement)\n2. Separate people from the problem\n3. Focus on interests, not positions\n4. Create win-win solutions\n\n**Practice:**\nIn your next disagreement or negotiation, try to understand the other person's underlying interests before stating your position. Ask: 'What's most important to you here?'" },
  { dayNumber: 20, title: "Legacy & Vision", content: "You are building something that will outlast you. Today we define your legacy.\n\n**Your Legacy Statement:**\nA legacy is not built in a day — but it IS built through daily choices.\n\n**Questions to define your legacy:**\n1. How do you want to be remembered?\n2. What impact do you want to have on your family, community, and field?\n3. What values do you want to embody?\n4. What would you do if you knew you could not fail?\n\n**Practice:**\nWrite your eulogy — not morbidly, but as a vision of the life you want to have lived. Let it guide your decisions." },
  { dayNumber: 21, title: "Program Completion & Next Steps", content: `🎉 CONGRATULATIONS! You've completed 21 days!\n\nThis is not an ending — it is a beginning.\n\n**What you've built over 21 days:**\n✅ A growth mindset\n✅ Daily habits and consistency\n✅ Deep work practices\n✅ Communication skills\n✅ Goal-setting frameworks\n✅ Emotional intelligence\n✅ Resilience\n✅ Leadership principles\n✅ Financial literacy\n✅ Personal branding\n✅ Health practices\n✅ Networking skills\n✅ Creative thinking\n✅ Discipline\n✅ Vision and legacy\n\n**Your Next Steps:**\n1. Complete and submit your final project video\n2. Continue your daily habits — they're working!\n3. Share what you've learned with others\n4. Set your next 21-day challenge\n\n**Final Reflection:**\nWrite a letter to the person you were on Day 1. Tell them what you've discovered. Then share it with someone who needs to hear it.\n\nThank you for showing up every day. Now go change the world. 🌟` },
];

const allLessons = [...lessons, ...additionalTopics];

async function seedLessons() {
  console.log("Seeding lessons...");
  const batch = db.batch();
  
  for (const lesson of allLessons) {
    const ref = db.collection("lessons").doc(`day${lesson.dayNumber}`);
    batch.set(ref, {
      ...lesson,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }
  
  await batch.commit();
  console.log(`✅ Seeded ${allLessons.length} lessons successfully!`);
  process.exit(0);
}

seedLessons().catch((err) => {
  console.error("❌ Error seeding:", err);
  process.exit(1);
});
