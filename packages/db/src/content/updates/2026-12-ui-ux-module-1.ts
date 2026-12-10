import type { ContentUpdate } from "./types";

/**
 * UI/UX Fundamentals, Module 1 (Hierarchy basics).
 * Each lesson: video (uploaded in /admin) → reading → knowledge-check quiz. Then the module quiz.
 */

const IMG = "/lessons/ui-ux-fundamentals";

/* ───────────── Lesson 1.1 ───────────── */

const reading11 = `### 1.1.1 Scenario: Ada's wrong tap

Ada wants to send ₦5,000 to her sister for school fees. She opens her bank app in a hurry at the bus stop.

The screen shows a big orange banner, four green buttons in a row and two small grey boxes. Ada taps the biggest button. It says **Buy airtime**.

Nothing was broken in the app. Every button worked. But the screen did not show Ada where to go. In this lesson, you will learn why that happened and how designers stop it.

### 1.1.2 What is visual hierarchy?

**Visual hierarchy** is the order in which people notice things on a screen. The most important item is seen first, the next most important second, and so on.

Think of a newspaper front page. You see the headline first, then the big photo, then the smaller stories. Nobody told you that order. The size and position of each item told you.

Screens work the same way. Designers set the order using four tools:

| Tool | What it does | Lesson |
| --- | --- | --- |
| Size | Bigger things are seen first | 1.2 |
| Weight | Bold text stands out from regular text | 1.2 |
| Colour and emphasis | A strong colour pulls the eye; grey pushes items back | 1.3 |
| Space | Empty space around an item makes it stand alone | 1.4 |

### 1.1.3 People scan, they don't read

Most people do not read a screen from top to bottom. They glance at it, pick out a few words and shapes, and decide where to tap. This often takes about two seconds.

On a phone, the eye usually moves like this:

1. Top of the screen: "Where am I?"
2. The biggest or brightest item: "What is this for?"
3. The main button, often near the bottom where the thumb rests: "What do I do?"

If the screen answers these three questions quickly, people feel confident. If it doesn't, they hesitate, guess or leave.

### 1.1.4 One screen, one main job

Every screen should have one **primary action**: the one thing most people came to do. Everything else supports it or gets out of the way.

| Level | On a send-money screen | How it should look |
| --- | --- | --- |
| Primary | Send | One large, filled button in the brand colour |
| Secondary | Save as beneficiary | Outlined button or text link |
| Tertiary | Terms, help, promo | Small grey text, or moved to another screen |

A quick test: cover the screen with your hand, then show it for five seconds. Ask a friend, "What was that screen for, and where would you tap?" If they can't answer, the hierarchy needs work. This is called a **5-second test**.

### 1.1.5 Signs of broken hierarchy

- Several buttons have the same size and colour.
- Many words are bold, so bold no longer stands out.
- Bright colours are used for things that don't matter, such as a promo banner.
- Items are packed together with equal spacing, so nothing stands alone.
- The main action is hidden, small or below the fold.

Ada's screen had equal buttons and a loud promo banner. That is why she tapped the wrong thing.

### 1.1.6 What did I learn in this lesson?

- Visual hierarchy is the order in which people notice things on a screen.
- People scan screens in about two seconds instead of reading them.
- Size, weight, colour and space are the four tools that set the order.
- Each screen should have one primary action that stands out clearly.
- When everything shouts, nothing is heard: too much emphasis destroys hierarchy.`;

/* ───────────── Lesson 1.2 ───────────── */

const reading12 = `### 1.2.1 Scenario: Tunde can't find the total

Tunde orders lunch on a food app. On the order summary, every line looks the same: the restaurant name, each dish, the delivery fee and the total are all the same size and the same weight.

He wants to know one thing: how much will this cost? He has to read every line to find it. By the time he does, he has nearly given up.

The information was all there. It just had no ranking.

### 1.2.2 Size ranks information

The simplest way to say "this matters more" is to make it **bigger**. People see large things first and read small things last.

On Tunde's screen, the total should be the biggest number. The dishes can be normal size. The small print, like "Prices include VAT", can be small.

Two rules keep size working:

1. **Use only a few sizes.** Three or four text sizes are enough for most screens. Every extra size makes the ranking harder to read.
2. **Make the steps clear.** If a heading is only a little bigger than the text under it, nobody notices the difference. Each level should look clearly bigger than the one below.

### 1.2.3 Weight adds a second signal

**Weight** is how thick the letters are: regular, medium or bold. Bold text pulls the eye even when it is the same size as the text around it.

Use bold for the few things people look for: a title, a total, a name. Leave the rest regular.

If you make everything bold, nothing stands out. Bold only works because most text is not bold.

### 1.2.4 Size and weight together

Most clear screens use the same simple ladder:

| Level | Size | Weight | Example |
| --- | --- | --- | --- |
| Heading | Large | Bold | Order summary |
| Key number or subheading | Medium | Bold | Total ₦6,600 |
| Body text | Regular | Regular | Jollof rice and chicken × 1 |
| Caption | Small | Regular, often grey | Prices include VAT |

Each step down is smaller, lighter or both. That is how the eye knows where to start and what can wait.

### 1.2.5 Common mistakes

- **Everything the same size.** No starting point, so people read line by line.
- **Too many sizes.** Seven different sizes on one screen look messy and confusing.
- **Bold everywhere.** When everything is bold, bold means nothing.
- **Important things in tiny text.** Prices, dates and warnings people need should never be the smallest text.
- **Writing in ALL CAPITALS for emphasis.** Capitals are harder to read and feel like shouting. Use size or weight instead.

### 1.2.6 What did I learn in this lesson?

- Bigger things are seen first, so the most important information should be the largest.
- Use three or four text sizes, with clear steps between them.
- Bold works only when most text is regular.
- Combine size and weight into a simple ladder: heading, key information, body, caption.
- Never hide important information in small text.`;

/* ───────────── Lesson 1.3 ───────────── */

const reading13 = `### 1.3.1 Scenario: Too many orange buttons

Chioma opens a delivery app to track her parcel. The screen has three bright orange buttons: **Track parcel**, **Rate driver** and **Invite friends**. There is also a red "NEW" badge and a yellow banner about a sale.

Her eye jumps from orange to red to yellow and back. She can't tell which button she needs. Every element is asking for attention, so none of them gets it.

### 1.3.2 What is emphasis?

**Emphasis** means making one element stand out from what is around it. It works through **contrast**: something looks important because it is different from its neighbours.

A purple button stands out on a white screen. The same purple button on a purple banner disappears. Emphasis is never about one element alone. It is about the difference.

### 1.3.3 Colour pulls the eye

Colour is one of the strongest tools for emphasis.

- Use your **strongest colour** (usually the brand colour) for the one main action on the screen.
- Use **neutral colours** (white, light grey, dark grey text) for everything else.
- Use **grey** to push less important things back, like captions, dates and help text.
- Keep it **consistent**. If the main button is purple on one screen, make it purple on every screen. People learn where to look.

### 1.3.4 Emphasise one thing

Emphasis works like money: the more you spend, the less each one is worth. If three buttons are bright, each one is worth a third of the attention.

| Level | How it looks | Example |
| --- | --- | --- |
| Primary | Filled button in the strongest colour | Track parcel |
| Secondary | Outlined button, or a soft tinted button | Rate driver |
| Tertiary | Plain text link, often grey | Invite friends |

Badges, banners and alerts also use emphasis. Save them for things that really need attention, like an error or a payment that failed.

### 1.3.5 Don't rely on colour alone

Some people can't tell certain colours apart, especially red and green. Others use their phones in bright sunlight, where colours fade.

So never use colour as the only signal:

- An error should have a message, not just a red border.
- A "success" state should have a tick icon or words, not just green.
- A selected tab should be bold or underlined, not just a different colour.

You will learn how to check colour contrast properly in Module 3.

### 1.3.6 What did I learn in this lesson?

- Emphasis makes one element stand out through contrast with its neighbours.
- Use the strongest colour for the one main action, and neutral or grey for the rest.
- The more things you emphasise, the less each one stands out.
- Use filled, outlined and text-link styles for primary, secondary and tertiary actions.
- Never use colour as the only way to show meaning.`;

/* ───────────── Lesson 1.4 ───────────── */

const reading14 = `### 1.4.1 Scenario: Ifeoma types in the wrong box

Ifeoma is signing up for a savings app. The form has two fields: **Phone number** and **Referral code**. Each label sits exactly halfway between two boxes.

She types her phone number into the referral box. The form shows an error, and she has to start again.

The labels were correct. The **spacing** told her the wrong story about which label belonged to which box.

### 1.4.2 Space is a design tool

Empty space is not wasted space. It is one of the four tools that set hierarchy.

When an element has plenty of space around it, it stands alone, and the eye goes to it. A main button with clear space above and below it is easier to notice than one squeezed between other things.

Designers often call this **white space**, even when the background isn't white.

### 1.4.3 Close things look related

People assume that things close together belong together. This is called **proximity**.

- A label should sit **closer to its own field** than to anything else.
- Items in the same group should be **close to each other**.
- Different groups should be **further apart** than the items inside them.

| Gap | Size |
| --- | --- |
| Label to its own field | Smallest |
| Between fields in the same group | Medium |
| Between different sections | Largest |

On Ifeoma's form, moving each label right above its box would have fixed the problem.

### 1.4.4 Use a few spacing sizes

Just like text sizes, spacing works best when you choose a small set of gaps and reuse them, for example 8, 16, 24 and 32 pixels. Random gaps (7 here, 13 there) make a screen feel untidy, even if people can't say why.

You will learn a full spacing system in Module 2.

### 1.4.5 Signs of bad spacing

- **Everything packed together.** Nothing stands alone, so nothing is noticed first.
- **The same gap everywhere.** Groups disappear, and the screen reads as one long list.
- **Floating labels.** A label is as close to the wrong field as to the right one.
- **Buttons too close together.** On a phone, people tap the wrong one. Give touch targets at least 44 pixels and space between them.

### 1.4.6 What did I learn in this lesson?

- Empty space around an element makes it stand out.
- Things close together look related, so keep labels close to their own fields.
- Leave more space between groups than inside them.
- Use a small set of spacing sizes and reuse them.
- On phones, give buttons enough size and space to tap without mistakes.`;

export const uiUxModule1: ContentUpdate = {
  id: "2026-12-10-ui-ux-module-1",
  courseSlug: "ui-ux-fundamentals",
  lessons: [
    {
      slug: "why-hierarchy-matters",
      minutes: 6,
      summary: "Why some screens are easy to use: the order in which people notice things.",
      reading: reading11,
      questions: [
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "What is visual hierarchy?",
          options: ["The order in which people notice things on a screen", "The colour scheme of an app", "The menu structure of an app"],
          answer: 0,
          explanation: "Hierarchy is the order of attention: what gets noticed first, second and last.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "How do most people take in a screen at first?",
          options: ["They read every word from top to bottom", "They scan it in a couple of seconds and pick out a few things", "They read the smallest text first"],
          answer: 1,
          explanation: "People scan before they read. In about two seconds they decide what matters and what to ignore.",
          hint: "Think about how you look at a new app screen.",
        },
        {
          type: "order",
          overline: "Put in order",
          prompt: "On a phone, put the eye’s usual path in order.",
          body: "Drag a step, or use the arrows.",
          options: ["The main button near the bottom", "The top of the screen", "The biggest or brightest item"],
          answer: [1, 2, 0],
          explanation: "Top (“Where am I?”), then the biggest or brightest item (“What is this for?”), then the main button (“What do I do?”).",
        },
        {
          type: "tap",
          overline: "5-second test",
          prompt: "Where would you tap to finish the main job on this screen?",
          image: `${IMG}/food-checkout.png`,
          peekSeconds: 5,
          answer: [5.1, 89.8, 89.5, 6.8],
          explanation: "You came here to finish your order. The big orange button is the only filled one, and that’s on purpose.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "On a send-money screen, which should be the *primary* action?",
          options: ["Send", "Save as beneficiary", "Get 2GB data free!"],
          answer: 0,
          explanation: "Send is the job most people came to do. Saving a beneficiary is secondary, and a promo is tertiary at best.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Which of these is a sign of *broken* hierarchy?",
          options: ["One filled button, with other actions as text links", "Four buttons with the same size and colour", "A large amount with small grey terms below it"],
          answer: 1,
          explanation: "When several buttons look the same, nothing tells people which one matters. That’s what happened to Ada.",
        },
        {
          type: "tap",
          overline: "5-second test",
          prompt: "Where would you tap on this screen?",
          image: `${IMG}/login-broken.png`,
          peekSeconds: 5,
          answer: null,
          explanation: "When everything looks equal, the screen makes you think. In the next lessons you’ll learn how to fix that.",
        },
      ],
    },
    {
      slug: "size-and-weight",
      minutes: 6,
      summary: "Use size and weight to rank information from most to least important.",
      reading: reading12,
      questions: [
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Which layout is easier to scan?",
          options: ["Every line the same size and weight", "A bold title, a regular description, a small grey date", "Everything in bold so nothing is missed"],
          answer: 1,
          explanation: "Different sizes and weights create clear levels, so the eye knows where to start and what can wait.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "On Tunde’s order summary, the total is the same size as every dish. What’s the best fix?",
          options: ["Make the total larger and bold", "Put the total in capital letters", "Add more lines so the total is at the end"],
          answer: 0,
          explanation: "Size and weight are the clearest signals. Capitals are harder to read and feel like shouting.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "How many text sizes does a simple screen usually need?",
          options: ["One size for everything", "Three or four, with clear steps between them", "A different size for every element"],
          answer: 1,
          explanation: "A few clear sizes make the ranking easy to read. Too many sizes make it messy.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "What happens when almost everything on a screen is bold?",
          options: ["Nothing stands out any more", "The screen becomes easier to read", "People read it more carefully"],
          answer: 0,
          explanation: "Bold only works because most text is regular. If everything is bold, bold means nothing.",
        },
        {
          type: "order",
          overline: "Put in order",
          prompt: "Order these from most to least prominent.",
          body: "Drag a step, or use the arrows.",
          options: ["Small grey caption", "Large bold heading", "Regular body text", "Medium bold subheading"],
          answer: [1, 3, 2, 0],
          explanation: "Heading, then subheading, then body, then caption. Each step down is smaller or lighter than the one before.",
        },
      ],
    },
    {
      slug: "choosing-what-to-emphasise",
      minutes: 6,
      summary: "Use colour and contrast to make one thing stand out.",
      reading: reading13,
      questions: [
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "What makes an element stand out?",
          options: ["Being different from what’s around it", "Being placed at the top of the screen", "Having the longest text"],
          answer: 0,
          explanation: "Emphasis comes from contrast. A purple button stands out on white, but disappears on a purple banner.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Which colour should the main button use?",
          options: ["The brand’s strongest colour", "The same grey as the text", "A different colour on each screen"],
          answer: 0,
          explanation: "Use the strongest colour for the one main action, and keep it consistent so people learn where to look.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Chioma’s screen has three bright orange buttons. What’s the problem?",
          options: ["Orange is the wrong colour", "None of them stands out, so she can’t tell which to tap", "The buttons are too small"],
          answer: 1,
          explanation: "The more things you emphasise, the less each one stands out. Make one primary and the rest secondary or tertiary.",
        },
        {
          type: "order",
          overline: "Put in order",
          prompt: "Order these buttons from most to least emphasis.",
          body: "Drag a step, or use the arrows.",
          options: ["Grey text link", "Filled button in the brand colour", "Outlined button"],
          answer: [1, 2, 0],
          explanation: "Filled for the primary action, outlined for secondary, a plain text link for tertiary.",
        },
        {
          type: "tap",
          overline: "5-second test",
          prompt: "Which button gets the most emphasis here? Tap it.",
          image: `${IMG}/bus-booking.png`,
          peekSeconds: 5,
          answer: [5.1, 89.8, 89.5, 6.8],
          explanation: "Find buses is the only filled button in the strongest colour. The recent trips are grey links because they matter less.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "A form shows an error only with a red border. Why is that a problem?",
          options: ["Red borders look old-fashioned", "Some people can’t see the colour difference, so they miss the error", "Red should only be used for buttons"],
          answer: 1,
          explanation: "Never use colour as the only signal. Add a message or an icon so everyone can see the error.",
        },
      ],
    },
    {
      slug: "spacing",
      minutes: 5,
      summary: "Use space to group related things and make important things stand alone.",
      reading: reading14,
      questions: [
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Why does a main button with clear space around it get noticed sooner?",
          options: ["Space makes it stand alone, so the eye goes to it", "Space makes the button load faster", "It doesn’t; space is wasted"],
          answer: 0,
          explanation: "Empty space is a hierarchy tool. Something with room around it stands alone and draws the eye.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "A label sits exactly halfway between two fields. What may happen?",
          options: ["Nothing, people read labels anyway", "People may type into the wrong field", "The form loads faster"],
          answer: 1,
          explanation: "Things that are close together look related. Keep each label closer to its own field than to anything else.",
        },
        {
          type: "order",
          overline: "Put in order",
          prompt: "Order these gaps from smallest to largest.",
          body: "Drag a step, or use the arrows.",
          options: ["Between two sections", "Label to its own field", "Between fields in the same group"],
          answer: [1, 2, 0],
          explanation: "Smallest inside a pair, medium inside a group, largest between groups. That’s how people see what belongs together.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Which spacing approach makes a screen look tidy?",
          options: ["A different gap wherever it fits", "A small set of gaps, like 8, 16, 24 and 32, reused everywhere", "No gaps, to fit more on the screen"],
          answer: 1,
          explanation: "Reusing a few spacing sizes makes the screen feel organised, even if people can’t say why.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Two buttons on a phone screen almost touch. What’s the risk?",
          options: ["People tap the wrong one", "The screen looks too empty", "The buttons become harder to read"],
          answer: 0,
          explanation: "Fingers are less precise than a mouse. Give buttons at least 44 pixels and some space between them.",
        },
      ],
    },
    {
      slug: "module-1-quiz",
      minutes: 5,
      summary: "Eight questions on everything in Module 1. Pass it before moving on to Module 2.",
      questions: [
        {
          type: "choose",
          overline: "Module quiz · 1 of 8",
          prompt: "What is visual hierarchy?",
          options: ["The order people notice things on a screen", "The number of colours on a screen", "A list of pages in an app"],
          answer: 0,
          explanation: "Hierarchy is the order of attention: what gets noticed first, second and last.",
        },
        {
          type: "choose",
          overline: "Module quiz · 2 of 8",
          prompt: "Which are the four tools that set hierarchy?",
          options: ["Size, weight, colour and space", "Logo, photos, icons and fonts", "Headers, footers, menus and tabs"],
          answer: 0,
          explanation: "Size, weight, colour and space each push an element up or down the order people notice things.",
        },
        {
          type: "choose",
          overline: "Module quiz · 3 of 8",
          prompt: "How many main actions should a screen usually have?",
          options: ["One", "Three", "As many as possible"],
          answer: 0,
          explanation: "One clear primary action. Other actions can exist, but they should look secondary.",
        },
        {
          type: "choose",
          overline: "Module quiz · 4 of 8",
          prompt: "Which change pushes an element *down* the hierarchy?",
          options: ["Making it bolder", "Giving it more space around it", "Making it smaller and greyer"],
          answer: 2,
          explanation: "Smaller, lighter and lower-contrast elements get noticed later. That’s useful for secondary information.",
        },
        {
          type: "choose",
          overline: "Module quiz · 5 of 8",
          prompt: "A promo banner is the brightest thing on a send-money screen. What’s wrong?",
          options: ["Nothing, promos should be bright", "It pulls attention away from the main job: sending money", "The banner should be at the bottom"],
          answer: 1,
          explanation: "The brightest thing gets noticed first. On a send-money screen, that should be the amount and the Send button.",
        },
        {
          type: "order",
          overline: "Module quiz · 6 of 8",
          prompt: "Order these from most to least prominent.",
          body: "Drag a step, or use the arrows.",
          options: ["Regular body text", "Filled button in the brand colour", "Small grey caption", "Large bold heading"],
          answer: [3, 1, 0, 2],
          explanation: "The heading and the main button lead. Body text follows, and the small grey caption comes last.",
        },
        {
          type: "choose",
          overline: "Module quiz · 7 of 8",
          prompt: "Where should a form label sit?",
          options: ["Exactly halfway between two fields", "Closer to its own field than to anything else", "At the top of the form, above all the fields"],
          answer: 1,
          explanation: "Things close together look related. A label next to its own field can’t be mistaken for another one.",
        },
        {
          type: "tap",
          overline: "Module quiz · 8 of 8",
          prompt: "This Pebbles Pay screen is broken. Which button *should* be the main one? Tap it.",
          image: `${IMG}/pebbles-pay-broken.png`,
          peekSeconds: 0,
          answer: [50.8, 42.2, 21.0, 5.6],
          explanation: "Send is the screen’s main job. In the next modules you’ll fix this screen so Send stands out.",
          hint: "What did this person open the app to do?",
        },
      ],
    },
  ],
};
