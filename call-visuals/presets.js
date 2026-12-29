/* One ready-made example per kind of business.
   A page made for one business starts from one of these, and prep.js changes the parts that should match their intake. */
window.PRESETS = (() => {
  /* Steps that are the same for almost everyone. 1 = the system can handle it, 0 = still needs the owner */
  const runs = [["Answer the first message", 1], ["Ask the basic questions", 1], ["Book the time", 1], ["Remind them about it", 1], ["Remember to follow up", 1], ["Send the invoice", 1], ["Remind people who haven't paid", 1], ["Ask for a review", 1]];
  const base = {
    customer: "Maria L.", area: "Serving your town and the towns nearby", directories: "Directories like Yelp",
    reminderTitle: "Follow up with Maria today", amounts: [500, 1000, 5000],
    slots: ["8:00", "10:00", "1:00", "3:00"]
  };
  const make = o => ({ ...base, ...o });

  return {
    general: make({
      label: "Any business", art: "desk", business: "Your Business",
      sources: ["Google", "Facebook", "A referral", "Past customers"],
      headline: "What you do, and who you do it for", button: "Request a quote", ask: "a quote", asked: "quote",
      form: { title: "Tell us what you need", questions: [
        ["What do you need help with?", "The main service", "The job", "You know if it's work you want."],
        ["What's going on right now?", "What we have isn't working anymore", "The problem", "You hear it in their words."],
        ["When do you need it?", "In the next month", "Timing", "You know who to call first."],
        ["How did you hear about us?", "A friend sent me", "Where they came from", "You know what's bringing people in."],
        ["Name and best way to reach you", "Maria L., text", "How to reach them", "It's saved, with nothing to write down."]] },
      reply: "Hi Maria, we got your request. We'll be in touch by tomorrow to talk it through.",
      alertTitle: "New request", alert: "Maria L., main service, needs it in the next month.",
      reminderWhen: "7 days after your quote", reminder: "She has your quote and hasn't answered. Everything she told you is right here.",
      stages: ["New", "Call set", "Quote sent", "Won"], need: "Main service",
      stageNotes: ["Maria just sent the form. Next: set up a call.", "The call is on your calendar, with her answers attached.", "The quote is out. If she hasn't answered in 7 days, you get a reminder.", "She said yes. When the work is done, she gets a note asking for a review."],
      others: [["Tom R.", "One-time project", 1], ["Grace P.", "Monthly service", 2], ["Sam W.", "One-time project", 2], ["Lee H.", "Monthly service", 3]],
      work: [["Send Grace her quote", "In your head", "You", "Mon", 1], ["Call Tom back", "Voicemail", "You", "Mon", 1], ["Order supplies", "Sticky note", "Team", "Tue", 0], ["Finish Lee's project", "Whiteboard", "Team", "Wed", 0], ["Answer Sam's question", "Text message", "You", "Thu", 0], ["Send this week's invoices", "Email", "You", "Fri", 0]],
      tasks: [...runs, ["Talk to the customer", 0], ["Price the work", 0], ["Do the work", 0]],
      search: "your service near me", competitor: "Another business like yours", profile: "Your services, listed one by one",
      invoice: { what: "Main service", amount: "$1,200.00" }
    }),

    trades: make({
      label: "Trades and repair", art: "house", business: "Your Repair Co.",
      sources: ["A referral", "Google", "Facebook", "Past customers"], directories: "Directories like Angi and Yelp",
      headline: "Home repairs and maintenance in your town", button: "Request a quote", ask: "a quote", asked: "quote",
      form: { title: "Request a quote", questions: [
        ["What needs to be done?", "Repair the front porch", "The job", "You know if it's work you want."],
        ["What's going on with it?", "Two boards are soft and a step is loose", "The problem", "You hear it in their words."],
        ["Add a photo", "photo", "A photo", "You see it before you drive out."],
        ["When do you want it done?", "In the next month", "Timing", "You know who to call first."],
        ["Name, address and best way to reach you", "Maria L., 12 Sample St, text", "How to reach them", "It's saved, with nothing to write down."]] },
      reply: "Hi Maria, we got your request for the porch repair. Pick a time for us to come take a look, or we'll call you by tomorrow.",
      alertTitle: "New quote request", alert: "Maria L., porch repair, wants it in the next month. Photo attached.",
      reminderWhen: "7 days after your quote", reminder: "She has your quote and hasn't answered. Her number and photos are right here.",
      stages: ["New", "Visit set", "Quote sent", "Won"], need: "Porch repair",
      stageNotes: ["Maria just sent the form. Next: get a visit on the calendar.", "The visit is on your calendar, with her address and photo attached.", "The quote is out. If she hasn't answered in 7 days, you get a reminder.", "She said yes. When the job is done, the invoice goes out and she gets a note asking for a review."],
      others: [["Tom R.", "Fence repair", 1], ["Grace P.", "Drywall patch", 2], ["Sam W.", "Door install", 2], ["Lee H.", "Gutter cleaning", 3]],
      work: [["Order boards for Maria's porch", "Sticky note in the truck", "You", "Mon", 1], ["Call Tom back about the fence", "Voicemail", "You", "Mon", 1], ["Send Grace her quote", "In your head", "You", "Tue", 0], ["Finish Lee's gutters", "Whiteboard", "Crew", "Wed", 0], ["Pick up Sam's door", "Text message", "Crew", "Thu", 0], ["Invoice last week's jobs", "Notebook", "You", "Fri", 0]],
      tasks: [...runs, ["Look at the job", 0], ["Price the job", 0], ["Do the work", 0]],
      search: "handyman near me", competitor: "Another repair company", profile: "Repairs, installs, maintenance",
      invoice: { what: "Porch repair", amount: "$1,850.00" }
    }),

    landscaping: make({
      label: "Landscaping", art: "yard", business: "Your Landscaping Co.",
      sources: ["Google", "Facebook", "Yard sign", "A neighbor"], directories: "Directories like Angi and Yelp",
      headline: "Retaining walls, patios and yard work in your town", button: "Get a free estimate", ask: "an estimate", asked: "estimate",
      form: { title: "Get a free estimate", questions: [
        ["What do you need?", "Retaining wall", "The job", "You know if it's work you want."],
        ["What's going on with the yard?", "Old wall by the driveway is leaning", "The problem", "You hear it in their words."],
        ["Add a photo", "photo", "A photo", "You see it before you drive out."],
        ["When do you want it done?", "In 1 to 3 months", "Timing", "You know who to call first."],
        ["Name, address and best way to reach you", "Maria L., 12 Sample St, text", "How to reach them", "It's saved, with nothing to write down."]] },
      reply: "Hi Maria, we got your request for a retaining wall. We'll call you by tomorrow to set up a visit.",
      alertTitle: "New estimate request", alert: "Maria L., retaining wall, wants it in 1 to 3 months. Photo attached.",
      reminderWhen: "7 days after your estimate", reminder: "She has your estimate and hasn't answered. Her number and photos are right here.",
      stages: ["New", "Visit set", "Estimate sent", "Won"], need: "Retaining wall",
      stageNotes: ["Maria just sent the form. Next: call her and set a visit.", "The visit is on your calendar, with her address and photo attached.", "The estimate is out. If she hasn't answered in 7 days, you get a reminder.", "She said yes. When the job is done, she gets a note asking for a review."],
      others: [["Tom R.", "Patio", 1], ["Grace P.", "Spring cleanup", 2], ["Sam W.", "Drainage", 2], ["Lee H.", "Sod and beds", 3]],
      work: [["Order stone for Maria's wall", "Sticky note in the truck", "Crew", "Mon", 1], ["Call Tom about the patio", "Voicemail", "You", "Mon", 1], ["Send Grace her estimate", "In your head", "You", "Tue", 0], ["Fix the mower blade", "Text from the crew", "Crew", "Wed", 0], ["Start Lee's sod", "Whiteboard", "Crew", "Thu", 0], ["Invoice for spring cleanup", "Email", "You", "Fri", 0]],
      tasks: [...runs, ["Visit the yard", 0], ["Price the job", 0], ["Do the work", 0]],
      search: "landscaper near me", competitor: "Another landscaper", profile: "Retaining walls, patios, cleanup",
      invoice: { what: "Retaining wall", amount: "$4,500.00" }
    }),

    fitness: make({
      label: "Fitness and wellness", art: "gym", business: "Your Training Studio",
      sources: ["Instagram", "Google", "A client's friend", "Facebook"],
      headline: "Personal training for people starting over", button: "Book a free first session", ask: "a free first session", asked: "plan",
      form: { title: "Book a free first session", questions: [
        ["What do you want to work on?", "Get stronger", "The goal", "You know what to plan for."],
        ["What have you tried before?", "A gym membership I stopped using", "What they've tried", "You know what to do differently."],
        ["How many days a week can you train?", "2 days", "Their schedule", "You know which option fits."],
        ["When do you want to start?", "Next week", "Timing", "You know who to call first."],
        ["Name and best way to reach you", "Maria L., text", "How to reach them", "It's saved, with nothing to write down."]] },
      reply: "Hi Maria, thanks for reaching out! Pick a time for your free first session and we'll go from there.",
      alertTitle: "New first session request", alert: "Maria L., wants to get stronger, 2 days a week, ready next week.",
      reminderWhen: "3 days after the session", reminder: "She did her free session and hasn't signed up yet. Her goals are right here.",
      stages: ["New", "Session booked", "Plan sent", "Signed up"], need: "Training 2 days a week",
      stageNotes: ["Maria just sent the form. Next: she picks a time for her free session.", "The session is on your calendar, with her goals attached.", "She has her plan and price. If she hasn't answered in 3 days, you get a reminder.", "She signed up. After a few weeks, she gets a note asking for a review."],
      others: [["Tom R.", "Small group", 1], ["Grace P.", "Training 3 days a week", 2], ["Sam W.", "Online coaching", 2], ["Lee H.", "Training 2 days a week", 3]],
      work: [["Write Lee's new program", "Notebook", "You", "Mon", 1], ["Text Tom about his session", "Text message", "You", "Mon", 1], ["Send Grace her plan", "In your head", "You", "Tue", 0], ["Check in with online clients", "Phone notes", "You", "Wed", 0], ["Post this week's schedule", "Instagram message", "You", "Thu", 0], ["Send monthly invoices", "Email", "You", "Fri", 0]],
      tasks: [...runs, ["Meet them", 0], ["Build their plan", 0], ["Coach them", 0]],
      search: "personal trainer near me", competitor: "Another trainer", profile: "1 on 1 training, small groups, online",
      invoice: { what: "Training, 8 sessions", amount: "$480.00" }, amounts: [100, 500, 1000]
    }),

    shop: make({
      label: "Food and shops", art: "shop", business: "Your Bakery",
      sources: ["Instagram", "Google", "Walk-ins", "A friend"],
      headline: "Custom cakes, made in your town", button: "Start a custom order", ask: "a custom order", asked: "quote",
      form: { title: "Start a custom order", questions: [
        ["What are you celebrating?", "8th birthday", "The order", "You know what kind of cake it is."],
        ["When do you need it?", "Saturday the 16th", "The date", "You know if you have room that week."],
        ["How many people?", "25", "The size", "You can price it right away."],
        ["Flavor, and any allergies?", "Chocolate, no nuts", "What matters", "Nobody has to remember it from a phone call."],
        ["Name and best way to reach you", "Maria L., text", "How to reach them", "It's saved, with nothing to write down."]] },
      reply: "Hi Maria, we got your order request for Saturday the 16th. We'll send your price by tomorrow.",
      alertTitle: "New custom order", alert: "Maria L., birthday cake for 25, Saturday the 16th. No nuts.",
      reminderWhen: "2 days after your quote", reminder: "She has your price and hasn't answered. Her date is coming up.",
      stages: ["New", "Details set", "Quote sent", "Ordered"], need: "Birthday cake for 25",
      stageNotes: ["Maria just sent the form. Next: confirm the details.", "The date is on your calendar, with her flavor and allergies attached.", "She has your price. If she hasn't answered in 2 days, you get a reminder.", "She ordered. After pickup, she gets a note asking for a review."],
      others: [["Tom R.", "Office lunch", 1], ["Grace P.", "Wedding cake", 2], ["Sam W.", "Cookie boxes", 2], ["Lee H.", "Graduation cake", 3]],
      work: [["Order flour and butter", "Sticky note on the fridge", "You", "Mon", 1], ["Call Tom about lunch", "Voicemail", "You", "Mon", 1], ["Send Grace her price", "In your head", "You", "Tue", 0], ["Bake Lee's cake", "Whiteboard", "Team", "Wed", 0], ["Box Sam's cookies", "Instagram message", "Team", "Thu", 0], ["Post the weekend schedule", "Text message", "You", "Fri", 0]],
      tasks: [...runs, ["Confirm the details", 0], ["Price the order", 0], ["Make it", 0]],
      search: "custom cakes near me", competitor: "Another bakery", profile: "Custom cakes, cookies, catering",
      invoice: { what: "Birthday cake for 25", amount: "$165.00" }, amounts: [25, 150, 1000], slots: ["9:00", "11:00", "2:00", "4:00"]
    }),

    office: make({
      label: "Office and professional", art: "desk", business: "Your Firm",
      sources: ["A referral", "Google", "LinkedIn", "Past clients"],
      headline: "Bookkeeping for owners who are behind on it", button: "Book a free consult", ask: "a free consult", asked: "proposal",
      form: { title: "Book a free consult", questions: [
        ["What do you need help with?", "Catching up on my books", "The work", "You know if it's a fit."],
        ["What's going on right now?", "I'm six months behind", "The problem", "You hear it in their words."],
        ["What do you use today?", "A spreadsheet", "Where they're starting", "You come to the call prepared."],
        ["When do you need it done?", "Before the end of the quarter", "Timing", "You know who to call first."],
        ["Name and best way to reach you", "Maria L., email", "How to reach them", "It's saved, with nothing to write down."]] },
      reply: "Hi Maria, we got your request. Pick a time for your free consult and bring any questions you have.",
      alertTitle: "New consult request", alert: "Maria L., six months behind on her books, needs it done this quarter.",
      reminderWhen: "5 days after your proposal", reminder: "She has your proposal and hasn't answered. Her notes are right here.",
      stages: ["New", "Consult set", "Proposal sent", "Signed"], need: "Bookkeeping catch-up",
      stageNotes: ["Maria just sent the form. Next: she picks a time for her consult.", "The consult is on your calendar, with her answers attached.", "The proposal is out. If she hasn't answered in 5 days, you get a reminder.", "She signed. Her welcome email goes out, and you can start."],
      others: [["Tom R.", "Monthly service", 1], ["Grace P.", "One-time cleanup", 2], ["Sam W.", "Monthly service", 2], ["Lee H.", "Quarterly review", 3]],
      work: [["Finish Lee's review", "Email", "You", "Mon", 1], ["Call Tom back", "Voicemail", "You", "Mon", 1], ["Send Grace her proposal", "In your head", "You", "Tue", 0], ["Ask Sam for his statements", "Sticky note", "Assistant", "Wed", 0], ["Set up Maria's file", "Whiteboard", "Assistant", "Thu", 0], ["Send monthly invoices", "Calendar note", "You", "Fri", 0]],
      tasks: [...runs, ["Talk to the client", 0], ["Price the work", 0], ["Do the work", 0]],
      search: "bookkeeper near me", competitor: "Another firm", profile: "Monthly books, cleanup, reviews",
      invoice: { what: "Bookkeeping catch-up", amount: "$1,500.00" }
    })
  };
})();
