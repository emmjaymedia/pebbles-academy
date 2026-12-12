import type { ContentUpdate } from "./types";

/**
 * UI/UX Fundamentals, Module 2 (Layout and spacing).
 * Each lesson: video (uploaded in /admin) → reading → knowledge-check quiz. Then the lab and the module quiz.
 */

const IMG = "/lessons/ui-ux-fundamentals";

/* ───────────── Lesson 2.1 ───────────── */

const reading21 = `### 2.1.1 Scenario: Kemi's shop looks messy

Kemi sells shoes on a small shopping app. Her product screen shows six shoes. One card is wide, the next is narrow. Some prices start at the left edge of the card, others in the middle. The first card touches the side of the phone.

Every photo is good and every price is right. But buyers say the shop "looks cheap", and many leave before they scroll.

Nothing on Kemi's screen lines up with anything else. There is no **grid**.

### 2.1.2 What is a layout grid?

A **layout grid** is a set of invisible columns that every element on a screen sits on. It is like the lines in an exercise book: you can't see them in the final page, but they keep the writing straight.

A grid has three parts:

| Part | What it is | Typical size on a phone |
| --- | --- | --- |
| Columns | The strips that content sits in | 4 columns |
| Gutters | The gaps between columns | 16 pixels |
| Margins | The space between the content and the edge of the screen | 16 pixels on each side |

An element can fill one column, two columns or all four. What matters is that its edges start and end on the grid.

### 2.1.3 A grid for every screen size

Bigger screens get more columns, so the same grid idea works everywhere:

| Screen | Columns | Margins |
| --- | --- | --- |
| Phone | 4 | 16 pixels |
| Tablet | 8 | 24 pixels |
| Laptop or desktop | 12 | 32 pixels or more |

Most of your learners and customers use phones, so start with the 4-column phone grid. On Kemi's screen, each product card could take two columns, so two cards sit side by side in every row, all the same width.

### 2.1.4 Let it breathe

A grid is not a reason to fill every centimetre of the screen. The margins keep content away from the edges, where thumbs and phone cases get in the way. The gutters keep cards apart, so each one reads as its own item.

This empty space is what makes a layout feel calm. You met **white space** in Lesson 1.4. A grid decides where that space goes, so it looks planned instead of left over.

### 2.1.5 Signs of a layout without a grid

- Cards or images in the same row have different widths for no reason.
- Text starts at a different distance from the edge on different parts of the screen.
- Content touches the edge of the phone.
- Gaps between cards change from row to row.
- The screen looks "busy" even though it has only a few items.

### 2.1.6 What did I learn in this lesson?

- A layout grid is a set of invisible columns that every element sits on.
- A grid has columns, gutters and margins.
- Phones usually use 4 columns with 16-pixel margins and gutters; tablets and desktops use more columns.
- Elements can span one or more columns, but their edges should land on the grid.
- Margins and gutters give a screen room to breathe, so it looks calm and trustworthy.`;

/* ───────────── Lesson 2.2 ───────────── */

const reading22 = `### 2.2.1 Scenario: Three designers, three sets of gaps

Emeka leads a small team building a bank app. Three designers each made a few screens. One used gaps of 7, 10 and 15 pixels. Another used 12, 20 and 30. The third just spaced things "by eye".

When the screens are put together, the app feels like three different apps. The login screen feels tight, the transfer screen feels loose, and nobody can say why. The developers keep asking, "Is this gap 13 or 14?"

The team needs a **spacing scale**.

### 2.2.2 What is a spacing scale?

A **spacing scale** is a short list of gaps that everyone agrees to use, and no others. Most teams use multiples of 8:

| Step | Size |
| --- | --- |
| Extra small | 4 pixels |
| Small | 8 pixels |
| Medium | 16 pixels |
| Large | 24 pixels |
| Extra large | 32 pixels |
| Section | 48 pixels |

This is often called the **8-point system**. Four is kept for very tight spots, such as the gap between an icon and its label.

Why 8? Phone screens come in different densities, and 8 multiplies cleanly at all of them. It also makes choices quick: if 16 feels too tight, try 24. You never need to argue about 17.

### 2.2.3 Which gap goes where?

Remember proximity from Lesson 1.4: things close together look related. A spacing scale turns that idea into a habit.

| Gap | Use it for |
| --- | --- |
| 4 | An icon and its label |
| 8 | A label and its field, a title and its subtitle |
| 16 | Between fields in a form, padding inside a card, screen margins |
| 24 | Between groups, such as "Your details" and "Delivery" |
| 32 to 48 | Between big sections of a screen |

The rule underneath: **the gap inside a group is always smaller than the gap around it.** If the space inside a card is 16, the space between cards should be at least 16, and usually more.

### 2.2.4 Spacing for thumbs

Spacing is also about fingers. On a phone, a button or link should be at least **44 pixels** tall, even if the text inside is small. Leave at least **8 pixels** between two tappable things, so people don't tap the wrong one.

These sizes come from the scale too: a 48-pixel button with 8 or 16 pixels between buttons fits it perfectly.

### 2.2.5 Common mistakes

- **Random gaps.** Values like 7, 13 and 22 make a screen feel untidy, even if people can't say why.
- **Bigger inside than outside.** When the padding inside a card is larger than the gap between cards, the cards blur together.
- **Squeezing to fit more.** Cutting gaps to fit one more item makes everything harder to read and tap.
- **Tiny tap targets.** A link that is only as tall as its text is easy to miss with a thumb.

### 2.2.6 What did I learn in this lesson?

- A spacing scale is a short list of agreed gaps, often 4, 8, 16, 24, 32 and 48.
- Using only these gaps makes every screen in an app feel like one product.
- Small gaps go inside groups; bigger gaps go between groups and sections.
- The gap inside a group should always be smaller than the gap around it.
- Buttons and links on phones need at least 44 pixels of height and space between them.`;

/* ───────────── Lesson 2.3 ───────────── */

const reading23 = `### 2.3.1 Scenario: Musa can't check his receipt

Musa buys a bus ticket from Abuja to Kaduna. The receipt screen lists the fare, a booking fee, a seat fee and the total. Each label is centred. The amounts sit wherever each line ended, so some are near the middle and some are near the edge.

Musa wants to check that the numbers add up. His eye has to jump from place to place to find each amount. He gives up and just hopes it's right.

All the information is there. It just isn't **aligned**.

### 2.3.2 What is alignment?

**Alignment** means placing items so their edges or centres sit on the same invisible line. When things line up, the eye can travel down that line in one smooth movement.

You can't see alignment lines, but you notice when they're missing. A screen where everything lines up feels tidy and trustworthy. A screen where nothing does feels careless, even if every item on it is correct.

Your grid from Lesson 2.1 gives you the main alignment lines: the left and right margins and the column edges.

### 2.3.3 Left-align most things

In languages read from left to right, such as English, Yoruba, Hausa and Swahili, people start every line at the left. So:

- **Left-align** paragraphs, lists, labels and form fields. Every line then starts in the same place.
- **Centre** only short things that stand alone, such as a heading on a welcome screen, an empty-state message or a single button.
- **Don't centre long text.** Each line starts somewhere new, so it's slow to read.

In languages read from right to left, such as Arabic, flip this rule and align to the right.

### 2.3.4 Line up numbers

Numbers have their own rule: **right-align amounts** in a list, so the last digits sit on top of each other. Then the eye can compare them, and add them up, at a glance.

| Hard to check | Easy to check |
| --- | --- |
| Amounts scattered after each label | Every amount right-aligned to the same edge |
| Some with .00, some without | The same format on every line |

Use the same format for every amount, too: if one line shows ₦500.00, the others shouldn't show ₦5,000 or N12000.

### 2.3.5 Fewer lines, calmer screen

Count the different places where things start on a screen. Each one is an alignment line. The fewer lines a screen has, the calmer it looks.

A good receipt might have only two: labels on the left margin and amounts on the right margin. Musa's receipt had a different starting point for almost every line.

### 2.3.6 What did I learn in this lesson?

- Alignment means placing items along shared invisible lines.
- The grid's margins and column edges give you your main alignment lines.
- Left-align text in left-to-right languages; centre only short, stand-alone items.
- Right-align amounts in a list, and use one format for every amount.
- The fewer alignment lines a screen has, the calmer and more trustworthy it looks.`;

/* ───────────── Lesson 2.4 (lab) ───────────── */

const reading24 = `### 2.4.1 Your brief

You've joined the design team at **Pebbles Market**, a grocery delivery app. Customers fill their basket, reach checkout, and then many of them leave without paying.

Your product manager sends you the checkout screen with one line: "People say it's confusing. Can you fix the layout?"

Here is the screen:

![The Pebbles Market checkout screen before the fix](${IMG}/checkout-broken.png)

### 2.4.2 Step 1: Spot the problems

Look at the screen for five seconds, then list what's wrong. Check it against everything from this module:

| Check | Question to ask |
| --- | --- |
| Grid | Does everything sit inside the same margins? |
| Spacing scale | Are the gaps from the scale, and is each gap inside a group smaller than the gap around it? |
| Proximity | Is each label closest to its own field? |
| Alignment | Do labels start on one line? Do the amounts line up? |
| Thumbs | Are the buttons at least 44 pixels tall, with space between them? |

You should find at least five problems.

### 2.4.3 Step 2: Set the grid

Start with the frame. Use a 4-column phone grid with 16-pixel margins on both sides. Move every element so its left and right edges sit on those margins. Nothing should touch the edge of the phone.

### 2.4.4 Step 3: Apply the spacing scale

Group the screen into three blocks: **Delivery**, **Your order** and **Payment**.

- Labels sit 8 pixels above their own fields.
- Fields in the same block are 16 pixels apart.
- Blocks are 24 to 32 pixels apart, with a small heading on each.

### 2.4.5 Step 4: Align and finish

- Left-align every label, heading and field on the left margin.
- Right-align every amount on the right margin, all in the same format.
- Make **Pay ₦9,850** the only filled button, full width, 48 pixels tall, with clear space above it. Keep "Back to basket" as a plain text link.

### 2.4.6 Step 5: Test it

Do a 5-second test with a friend, like in Lesson 1.1. Show them your new screen for five seconds, then ask: "How much will you pay, and where would you tap?" If they can answer both, your layout works.

Here is one possible fix. Yours doesn't have to match it exactly:

![The Pebbles Market checkout screen after the fix](${IMG}/checkout-fixed.png)

When you're ready, answer the lab questions to check your eye.`;

export const uiUxModule2: ContentUpdate = {
  id: "2026-12-12-ui-ux-module-2",
  courseSlug: "ui-ux-fundamentals",
  lessons: [
    {
      slug: "grids-that-breathe",
      minutes: 6,
      summary: "Use a layout grid with columns, gutters and margins so every screen looks calm and ordered.",
      reading: reading21,
      questions: [
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "What is a layout grid?",
          options: [
            "A set of invisible columns that every element sits on",
            "A table that shows data in rows",
            "A pattern used as a background image",
          ],
          answer: 0,
          explanation: "A grid is the invisible structure under a screen. Learners never see it, but it keeps everything lined up.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "What are the three parts of a layout grid?",
          options: ["Columns, gutters and margins", "Headers, footers and menus", "Rows, cells and borders"],
          answer: 0,
          explanation: "Columns hold the content, gutters separate the columns, and margins keep content away from the screen edge.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Which grid is a good starting point for a phone screen?",
          options: [
            "12 columns with no margins",
            "4 columns with 16-pixel margins and gutters",
            "1 column with content touching the edges",
          ],
          answer: 1,
          explanation: "Four columns with 16-pixel margins and gutters fits most phones. Bigger screens add columns.",
          hint: "Think about how narrow a phone screen is.",
        },
        {
          type: "tap",
          overline: "Spot it",
          prompt: "One card on Kemi's screen breaks the grid. Tap it.",
          image: `${IMG}/shop-grid-broken.png`,
          peekSeconds: 0,
          answer: [12.8, 36.3, 75.4, 20.4],
          explanation: "The Ankara sneakers card is wider than the others and starts at a different edge. Every card should span two columns.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Why should content stay inside the screen margins?",
          options: [
            "It keeps content away from the edges, where thumbs and phone cases get in the way",
            "It makes the app load faster",
            "It leaves room for adverts",
          ],
          answer: 0,
          explanation: "Margins give the screen room to breathe and keep text and buttons easy to read and tap.",
        },
      ],
    },
    {
      slug: "spacing-scale",
      minutes: 6,
      summary: "Pick a small set of gaps, like 8, 16 and 24, and use them everywhere.",
      reading: reading22,
      questions: [
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "What is a spacing scale?",
          options: [
            "A short list of gaps that everyone on a team agrees to use",
            "A tool that measures the size of a phone screen",
            "A rule that every gap must be the same size",
          ],
          answer: 0,
          explanation: "A spacing scale limits your choices to a few gaps, such as 4, 8, 16, 24, 32 and 48, so screens stay consistent.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Which set of gaps follows the 8-point system?",
          options: ["7, 13, 22 and 30", "8, 16, 24 and 32", "10, 15, 25 and 35"],
          answer: 1,
          explanation: "The 8-point system uses multiples of 8, with 4 kept for very tight spots.",
        },
        {
          type: "order",
          overline: "Put in order",
          prompt: "Order these gaps from smallest to largest.",
          body: "Drag a step, or use the arrows.",
          options: ["Between two sections of a screen", "An icon and its label", "Between fields in a form", "A label and its field"],
          answer: [1, 3, 2, 0],
          explanation: "4 for an icon and its label, 8 for a label and its field, 16 between fields, and 32 or more between sections.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "The padding inside each card is 24 pixels, but the gap between cards is only 8. What happens?",
          options: [
            "The cards blur together and look like one block",
            "The cards look neater",
            "Nothing, people won't notice",
          ],
          answer: 0,
          explanation: "The gap inside a group should always be smaller than the gap around it. Otherwise the groups disappear.",
          hint: "Remember proximity: what looks close, looks related.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "How tall should a button be on a phone?",
          options: ["As tall as its text", "At least 44 pixels", "Exactly 20 pixels"],
          answer: 1,
          explanation: "Thumbs need room. Make buttons and links at least 44 pixels tall, with at least 8 pixels between them.",
        },
      ],
    },
    {
      slug: "alignment",
      minutes: 5,
      summary: "Line things up on shared edges so screens are quick to read and easy to trust.",
      reading: reading23,
      questions: [
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "What does alignment mean?",
          options: [
            "Placing items so their edges sit on the same invisible lines",
            "Putting everything in the centre of the screen",
            "Making every item the same size",
          ],
          answer: 0,
          explanation: "Aligned items share invisible lines, so the eye can move down the screen smoothly.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "In an English-language app, how should a paragraph of text be aligned?",
          options: ["Centred", "Left-aligned", "Right-aligned"],
          answer: 1,
          explanation: "People start each line at the left, so left-aligned text is the quickest to read. Centre only short, stand-alone items.",
        },
        {
          type: "tap",
          overline: "Spot it",
          prompt: "Musa wants to add up his receipt. Which amount is out of line? Tap it.",
          image: `${IMG}/receipt-misaligned.png`,
          peekSeconds: 0,
          answer: [39.0, 21.6, 27.0, 4.7],
          explanation: "The booking fee sits in the middle of the line. Right-align every amount so the digits stack and can be compared.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Which list of prices is easiest to check?",
          options: [
            "₦2,500, then N300.00, then ₦12000",
            "₦2,500.00, ₦300.00 and ₦12,000.00, right-aligned",
            "Each price in a different colour",
          ],
          answer: 1,
          explanation: "One format, right-aligned, lets the digits line up so the eye can compare them at a glance.",
        },
        {
          type: "choose",
          overline: "Knowledge check",
          prompt: "Why does a screen with fewer alignment lines look calmer?",
          options: [
            "The eye has fewer starting points to jump between",
            "It uses less battery",
            "It has fewer colours",
          ],
          answer: 0,
          explanation: "Every new starting point is something the eye has to find. Fewer lines mean less work and a tidier look.",
        },
      ],
    },
    {
      slug: "layout-lab",
      minutes: 15,
      summary: "Use grids, spacing and alignment to fix a real checkout screen.",
      reading: reading24,
      questions: [
        {
          type: "tap",
          overline: "Lab · Spot the problem",
          prompt: "Which label sits closer to the wrong field? Tap it.",
          image: `${IMG}/checkout-broken.png`,
          peekSeconds: 0,
          answer: [5.1, 21.6, 29.1, 3.8],
          explanation: "“Phone number” floats halfway between two fields. Put each label 8 pixels above its own field.",
        },
        {
          type: "tap",
          overline: "Lab · Spot the problem",
          prompt: "Which part of the screen breaks the margins? Tap it.",
          image: `${IMG}/checkout-broken.png`,
          peekSeconds: 0,
          answer: [0, 46.4, 100, 6.6],
          explanation: "The “Your order” bar runs right to the edges of the phone. Keep content inside the 16-pixel margins.",
        },
        {
          type: "choose",
          overline: "Lab · Choose the fix",
          prompt: "The amounts in the order list start in different places. What's the fix?",
          options: [
            "Right-align every amount on the right margin, in one format",
            "Centre every amount",
            "Make the amounts bold",
          ],
          answer: 0,
          explanation: "Right-aligned amounts in one format line up digit by digit, so the total is easy to check.",
        },
        {
          type: "choose",
          overline: "Lab · Choose the fix",
          prompt: "“Pay” and “Back to basket” are two small buttons almost touching. What's the best fix?",
          options: [
            "Make Pay one full-width, 48-pixel filled button, and Back to basket a text link below it",
            "Make both buttons bigger and orange",
            "Move both buttons to the top of the screen",
          ],
          answer: 0,
          explanation: "One clear main action, big enough for a thumb, with space around it. The other action becomes secondary.",
        },
        {
          type: "order",
          overline: "Lab · Put in order",
          prompt: "Put the steps for fixing a layout in order.",
          body: "Drag a step, or use the arrows.",
          options: ["Apply the spacing scale", "Test it with a 5-second test", "Set the grid and margins", "Align labels and amounts"],
          answer: [2, 0, 3, 1],
          explanation: "Frame first, then the gaps, then the lines, then check it with a real person.",
        },
        {
          type: "tap",
          overline: "5-second test",
          prompt: "Here's the fixed screen. Where would you tap to pay?",
          image: `${IMG}/checkout-fixed.png`,
          peekSeconds: 5,
          answer: [4.1, 86.0, 91.8, 7.0],
          explanation: "Clear groups, lined-up amounts and one full-width button. Now the screen answers “How much?” and “Where do I tap?” in seconds.",
        },
      ],
    },
    {
      slug: "module-2-quiz",
      create: { module: 2, title: "Module quiz", kind: "quiz", after: "layout-lab" },
      minutes: 5,
      summary: "Eight questions on everything in Module 2. Pass it before moving on to Module 3.",
      questions: [
        {
          type: "choose",
          overline: "Module quiz · 1 of 8",
          prompt: "What are the three parts of a layout grid?",
          options: ["Columns, gutters and margins", "Logo, menu and footer", "Rows, borders and shadows"],
          answer: 0,
          explanation: "Columns hold content, gutters separate the columns, and margins keep content off the screen edge.",
        },
        {
          type: "choose",
          overline: "Module quiz · 2 of 8",
          prompt: "How many columns does a typical phone grid use?",
          options: ["2", "4", "12"],
          answer: 1,
          explanation: "Four columns fit a phone. Tablets often use 8 and desktops 12.",
        },
        {
          type: "choose",
          overline: "Module quiz · 3 of 8",
          prompt: "Which gap is NOT on an 8-point spacing scale?",
          options: ["16", "24", "13"],
          answer: 2,
          explanation: "The scale uses 4, 8, 16, 24, 32 and 48. Random values like 13 make screens feel untidy.",
        },
        {
          type: "choose",
          overline: "Module quiz · 4 of 8",
          prompt: "Which rule keeps groups clear on a screen?",
          options: [
            "The gap inside a group is smaller than the gap around it",
            "Every gap on the screen is the same size",
            "The gap inside a group is bigger than the gap around it",
          ],
          answer: 0,
          explanation: "Small gaps inside, bigger gaps between. That's how people see what belongs together.",
        },
        {
          type: "choose",
          overline: "Module quiz · 5 of 8",
          prompt: "What is the smallest height for a button on a phone?",
          options: ["24 pixels", "44 pixels", "100 pixels"],
          answer: 1,
          explanation: "At least 44 pixels, with at least 8 pixels between tappable things, so thumbs hit the right one.",
        },
        {
          type: "choose",
          overline: "Module quiz · 6 of 8",
          prompt: "When is it fine to centre text?",
          options: [
            "For a short heading or a single message that stands alone",
            "For long paragraphs",
            "For form labels",
          ],
          answer: 0,
          explanation: "Centre only short, stand-alone items. Paragraphs and labels read faster when every line starts on the same edge.",
        },
        {
          type: "order",
          overline: "Module quiz · 7 of 8",
          prompt: "Order these gaps from smallest to largest.",
          body: "Drag a step, or use the arrows.",
          options: ["Between fields in a form", "Between big sections", "A label and its field", "Between groups"],
          answer: [2, 0, 3, 1],
          explanation: "8 for a label and its field, 16 between fields, 24 between groups and 32 or more between sections.",
        },
        {
          type: "tap",
          overline: "Module quiz · 8 of 8",
          prompt: "Pebbles Pay now has one clear Send button, but one field breaks the layout. Tap it.",
          image: `${IMG}/pebbles-pay-layout.png`,
          peekSeconds: 0,
          answer: [12.8, 30.1, 74.4, 4.7],
          explanation: "The Amount field is narrower and starts off the margin. Every field should span the full width between the margins.",
          hint: "Look at where each field starts and ends.",
        },
      ],
    },
  ],
};
