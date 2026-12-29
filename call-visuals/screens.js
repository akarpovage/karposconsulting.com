/* The words and layout of every screen. Text marked data-t="..." is filled in from presets.js and prep.js. */
document.getElementById('page').innerHTML = `
<!-- Top bar: logo, business name box, full screen -->
<header>
  <div class="logo" role="img" aria-label="Karpos Consulting">Karpos<svg viewBox="0 0 22 28"><defs><linearGradient id="sun"><stop stop-color="#E8504A"/><stop offset="1" stop-color="#FFA36C"/></linearGradient></defs><circle cx="10" cy="19.5" r="8.5" fill="url(#sun)"/><path d="M5 16.6C5.8 14.6 7.4 13.3 9.4 12.9" stroke="#fff" stroke-opacity=".7" fill="none" stroke-linecap="round"/><path d="M10.6 11.4C13 7.6 17.2 7 19.8 8.6 18 12 14 13.8 10.6 11.4Z" fill="currentColor"/></svg><i>CONSULTING</i></div>
  <div class="switch" id="sets"><button data-v="requests" aria-pressed="true">Getting requests</button><button data-v="questions" aria-pressed="false">Other questions</button></div>
  <label for="trade" class="generic"><select id="trade" aria-label="Kind of business"></select></label>
  <label for="bizname" class="generic"><input id="bizname" aria-label="Business name" maxlength="34" autocomplete="off"></label>
  <strong id="madefor"></strong>
  <button class="quiet" id="full">Full screen</button>
</header>

<!-- The drawings (one per kind of business) are in art.js -->
<div id="art"></div>

<!-- What you told me: only shows on a page made for one business -->
<section class="scene" data-set="requests" data-name="What you told me" id="s-what-you-told-me">
  <div class="intro"><h2 data-t="told.title"></h2><p data-t="told.goal"></p></div><div class="told" id="told"></div>
</section>

<!-- 1. The whole picture -->
<section class="scene" data-name="The whole picture" id="s-whole-picture">
  <div class="intro"><h2>How a stranger's request gets to your phone</h2><p>People find you in different places. They all land on one page, answer a few questions, and the rest gets sorted for you.</p></div>
  <div class="map" id="map"><svg viewBox="0 0 1240 390" role="img" aria-label="The places people find you all lead to the landing page, then the intake form, then the automation, which emails the customer, alerts your phone and updates your customer list">
    <g class="wire"><path d="M150 50C250 50 240 185 318 185M150 140C230 140 250 185 318 185M150 230C230 230 250 185 318 185M150 320C250 320 240 185 318 185"/><path d="M462 185H560M690 185H792M888 185C970 185 960 60 1040 60M888 185H1040M888 185C970 185 960 310 1040 310"/></g>
    <path id="trip" d="M150 50C250 50 240 185 318 185H888C970 185 960 185 1040 185" fill="none"/>
    <!-- where people come from -->
    <g fill="#363940"><rect x="14" y="26" width="138" height="48" rx="24"/><rect x="14" y="116" width="138" height="48" rx="24"/><rect x="14" y="206" width="138" height="48" rx="24"/><rect x="14" y="296" width="138" height="48" rx="24"/></g>
    <text x="83" y="56" data-t="sources.0"></text><text x="83" y="146" data-t="sources.1"></text><text x="83" y="236" data-t="sources.2"></text><text x="83" y="326" data-t="sources.3"></text>
    <!-- landing page -->
    <rect x="318" y="105" width="144" height="160" rx="14" fill="#F6F0E8"/><svg x="328" y="126" width="124" height="66"><use data-art/></svg><circle cx="332" cy="116" r="3" fill="#8C9BAF"/><circle cx="342" cy="116" r="3" fill="#8C9BAF"/><rect x="336" y="202" width="108" height="8" rx="4" fill="#2A2C31"/><rect x="350" y="222" width="80" height="24" rx="12" fill="url(#sun)"/>
    <text x="390" y="294">Landing page</text><text class="soft" x="390" y="317">One page, one button</text>
    <!-- form -->
    <rect x="560" y="95" width="130" height="180" rx="20" fill="#F6F0E8"/><g fill="#fff" stroke="#C9BFB2"><rect x="575" y="116" width="100" height="24" rx="7"/><rect x="575" y="150" width="100" height="24" rx="7"/><rect x="575" y="184" width="100" height="24" rx="7"/></g><g fill="#8C9BAF"><rect x="583" y="125" width="60" height="6" rx="3"/><rect x="583" y="159" width="44" height="6" rx="3"/><rect x="583" y="193" width="70" height="6" rx="3"/></g><rect x="585" y="226" width="80" height="26" rx="13" fill="url(#sun)"/>
    <text x="625" y="304">Intake form</text><text class="soft" x="625" y="327">The questions you'd ask</text>
    <!-- automation -->
    <circle cx="840" cy="185" r="48" fill="url(#sun)"/><path d="M822 185a18 18 0 0 1 31-12M858 185a18 18 0 0 1-31 12" fill="none" stroke="#2A2C31" stroke-width="5" stroke-linecap="round"/><path d="M858 164v14h-14zM822 206v-14h14z" fill="#2A2C31"/>
    <text x="840" y="264">Automation</text><text class="soft" x="840" y="287">Runs by itself</text>
    <!-- results -->
    <g fill="#F6F0E8"><rect x="1040" y="34" width="70" height="50" rx="8"/><rect x="1052" y="142" width="46" height="86" rx="10"/><rect x="1040" y="280" width="70" height="60" rx="8"/></g><path d="M1044 40l31 24 31-24" fill="none" stroke="#2A2C31" stroke-width="3"/><rect x="1058" y="156" width="34" height="18" rx="5" fill="url(#sun)"/><g fill="#8C9BAF"><rect x="1050" y="292" width="50" height="6" rx="3"/><rect x="1050" y="306" width="50" height="6" rx="3"/><rect x="1050" y="320" width="34" height="6" rx="3"/></g>
    <g style="text-anchor:start"><text x="1124" y="56" style="text-anchor:start">They get</text><text x="1124" y="78" style="text-anchor:start">a reply</text><text x="1124" y="181" style="text-anchor:start">Your phone</text><text x="1124" y="203" style="text-anchor:start">lights up</text><text x="1124" y="307" style="text-anchor:start">It's on</text><text x="1124" y="329" style="text-anchor:start">your list</text></g>
    <g class="tool"><text class="tool" x="390" y="345">Your website</text><text class="tool" x="625" y="355">HubSpot or Google Forms</text><text class="tool" x="840" y="315">Zapier</text><text class="tool" x="1130" y="372">HubSpot or a Google Sheet</text></g>
    <circle id="dot" r="11" fill="url(#sun)" stroke="#F6F0E8" stroke-width="3" opacity="0"/>
  </svg></div>
  <div class="row"><button class="go" id="follow">Follow one request</button><button class="quiet" id="tools" aria-pressed="false">Show example tools</button></div>
</section>

<!-- 2. Landing page -->
<section class="scene" data-name="Landing page" id="s-landing-page"><div class="two">
  <div><div class="browser" id="site"><div class="bar"><i></i><i></i><i></i></div>
    <div class="top"><span data-biz></span><span class="links"><span>Home</span><span>About</span><span>Services</span><span>Gallery</span><span>Blog</span><span>Contact</span></span></div>
    <div class="hero"><svg aria-hidden="true"><use data-art/></svg></div>
    <div class="pitch" data-part="what"><h3 data-t="headline"></h3></div>
    <span class="fake" data-part="button" data-t="button"></span>
    <div class="many"><span>Read our story</span><span>See services</span><span>Follow us</span><span>Contact</span></div>
    <div class="proof" data-part="proof"><svg aria-hidden="true"><use data-art/></svg><svg aria-hidden="true" data-crop preserveAspectRatio="xMidYMid slice"><use data-art width="640" height="260"/></svg><span>A real customer review goes here</span></div>
    <div class="area" data-part="area" data-t="area"></div></div></div>
  <div><div class="intro"><h2>A landing page has one job</h2><p id="sitecopy" aria-live="polite"></p></div>
    <div class="switch" style="margin-top:18px" id="siteswitch"><button aria-pressed="false" data-v="regular">Regular website</button><button aria-pressed="true" data-v="landing">Landing page</button></div>
    <div class="points" id="points"></div></div>
</div></section>

<!-- 3. Intake form -->
<section class="scene" data-name="Intake form" id="s-intake-form"><div class="two">
  <div class="phone"><h3 data-t="form.title"></h3><div id="form" style="display:grid;gap:8px"></div><span class="fake" style="margin:4px 0 0;text-align:center">Send</span></div>
  <div><div class="intro"><h2>The form asks what you'd ask on the phone</h2><p>You start the first call already knowing the job. They can fill it out at 10 at night while you're off the clock.</p></div>
    <div class="why" id="why"></div><button class="go" id="fill">Fill it out</button></div>
</div></section>

<!-- 4. Automation -->
<section class="scene" data-name="Automation" id="s-automation">
  <div class="intro"><h2>What happens after they hit Send</h2><p>An automation is a rule you set up once. <b>When this happens, do that.</b></p></div>
  <div class="rule">When <span>the form is sent</span> do these four things</div>
  <div class="events" id="events">
    <div class="ev"><time>Right away</time><h3>They get a reply</h3><div class="pic mail"><b data-biz></b><span data-t="reply"></span></div></div>
    <div class="ev"><time>Right away</time><h3>Your phone gets an alert</h3><div class="pic lock"><div><b data-t="alertTitle"></b><br><span data-t="alert"></span></div></div></div>
    <div class="ev"><time>Right away</time><h3>It goes on your list</h3><div class="pic sheet"><div><span>Name</span><span>Status</span></div><div class="new"><span data-t="customer"></span><span data-t="stages.0"></span></div><div><span>Tom R.</span><span data-t="stages.1"></span></div><div><span>Grace P.</span><span data-t="stages.2"></span></div></div></div>
    <div class="ev"><time data-t="reminderWhen"></time><h3>You get a reminder</h3><div class="pic note"><b data-t="reminderTitle"></b><span data-t="reminder"></span></div></div>
  </div>
  <div><button class="go" id="send">Send the form</button></div>
</section>

<!-- 5. Customer list -->
<section class="scene" data-name="Your customer list" id="s-customer-list">
  <div class="intro"><h2>Every customer in one place, and what they need next</h2><p>This is all a <b>CRM</b> is: a list that remembers your customers for you. The four columns are your <b>sales pipeline</b>, the steps from first hello to paid work.</p></div>
  <div class="board" id="board"></div>
  <div class="row"><button class="go" id="move">Move them along</button><p id="next" aria-live="polite"></p></div>
</section>

<!-- 6. Before and after -->
<section class="scene" data-name="Before and after" id="s-before-after">
  <div class="intro"><h2>What you do now, and what's left when it's set up</h2><p>You keep the parts only you can do. The rest runs in the background.</p></div>
  <div class="switch" id="baswitch" style="justify-self:start"><button data-v="before" aria-pressed="true">By hand</button><button data-v="after" aria-pressed="false">Set up</button></div>
  <div class="sides"><div class="side"><h3><span id="n-you"></span> on you</h3><div class="chips" id="you"></div></div><div class="side auto"><h3><span id="n-auto"></span> running by themselves</h3><div class="chips" id="auto"></div></div></div>
</section>

<!-- SECOND SET: other questions owners ask -->
<!-- 7. Google -->
<section class="scene" data-set="questions" data-name="Google" id="s-google"><div class="two">
  <div class="search"><div class="ask" data-t="search"></div><div class="biz mine" id="profile"></div><div class="biz"><span><b data-t="competitor"></b>Reviews, photos, hours</span><svg aria-hidden="true"><use data-art/></svg></div><div class="biz" style="grid-template-columns:1fr;min-height:0"><span><b data-t="directories"></b>Lists of local companies</span></div><div class="biz" style="grid-template-columns:1fr;min-height:0"><span><b>Websites</b>Regular search results</span></div></div>
  <div><div class="intro"><h2>What people see when they look you up</h2><p>For local work, Google often shows business profiles before websites. The profile is free, and most of the setup is filling it in.</p></div>
    <div class="switch" style="margin-top:18px" id="gswitch"><button data-v="empty" aria-pressed="true">Barely filled in</button><button data-v="full" aria-pressed="false">Filled in</button></div>
    <ul class="list"><li><b>Fill in everything.</b> Services, hours, phone and the towns you cover.</li><li><b>Add real photos.</b> Ten or more from your own jobs.</li><li><b>Ask every customer for a review.</b> Send the link right after the job.</li></ul><p>Nobody can promise you first place on Google. We set up the basics and measure before and after.</p></div>
</div></section>

<!-- 8. Organizing the work -->
<section class="scene" data-set="questions" data-name="Organizing the work" id="s-organizing-work">
  <div class="intro"><h2>All your work in one easy place</h2><p>That's what <b>project management</b> is: what needs to get done, who's doing it and when. Same six things, two ways to keep track of them.</p></div>
  <div class="switch" id="wswitch" style="justify-self:start"><button data-v="loose" aria-pressed="true">All over the place</button><button data-v="plan" aria-pressed="false">In one place</button></div><div id="work"></div>
</section>

<!-- Scheduling -->
<section class="scene" data-set="questions" data-name="Scheduling" id="s-scheduling"><div class="two">
  <div class="cal" id="cal"></div>
  <div><div class="intro"><h2>They pick a time you already said yes to</h2><p>You choose the hours you want to take on. Anything already booked doesn't show, so nobody has to go back and forth.</p></div>
    <ul class="list" id="booked"><li><b>It goes on your calendar</b> with their name, number and what they need.</li><li><b>They get a confirmation</b> right away.</li><li><b>They get a reminder</b> the day before.</li></ul><button class="go" id="book">Pick a time</button></div>
</div></section>

<!-- Getting paid -->
<section class="scene" data-set="questions" data-name="Getting paid" id="s-getting-paid"><div class="two">
  <div class="bill"><div class="row" style="justify-content:space-between"><h3 data-biz></h3><span class="stamp" id="stamp"></span></div><p>Invoice for <span data-t="customer"></span></p><div class="line"><span data-t="invoice.what"></span><span data-t="invoice.amount"></span></div><div class="line total"><span>Total</span><span data-t="invoice.amount"></span></div><span class="fake" style="margin:0;text-align:center">Pay this invoice</span></div>
  <div><div class="intro"><h2>The invoice goes out without you sitting down to write it</h2><p>Your services and prices are saved once. When the work is done, the invoice is already filled in.</p></div>
    <ol class="paid" id="paid"><li><b>Done</b> You mark the job finished.</li><li><b>Sent</b> The invoice goes to their email with a pay button.</li><li><b>Late</b> If they forget, a reminder goes out for you.</li><li><b>Paid</b> It's marked paid, and you can see who still owes you.</li></ol><button class="go" id="finish">Finish the job</button></div>
</div></section>

<!-- 9. Card fees -->
<section class="scene" data-set="questions" data-name="Card fees" id="s-card-fees">
  <div class="intro"><h2>Where the money goes when a customer pays by card</h2><p>Part of every card payment goes to the customer's bank and the card brand. The <b>processor</b>, the company that runs the payment, adds its own part on top. How you're priced decides whether you can see it.</p></div>
  <div class="row"><span>Customer pays</span><div class="switch" id="amounts"><button data-v="500" aria-pressed="false">$500</button><button data-v="1000" aria-pressed="true">$1,000</button><button data-v="5000" aria-pressed="false">$5,000</button></div></div>
  <div class="fees" id="fees"></div>
  <p><span style="color:#B6C2D2">Gray-blue</span> goes to the bank and card brand. <span style="color:var(--peach)">Orange</span> is the part you can shop around. These are example rates. Your own statement shows the real ones.</p>
</section>

<!-- 10. Working together -->
<section class="scene" data-set="questions" data-name="Working together" id="s-working-together">
  <div class="intro"><h2>What it's like to work with me</h2><p>We build it together on live calls, so you know how it works when we're done.</p></div>
  <div class="trail">
    <div><svg viewBox="0 0 240 150" aria-hidden="true"><rect x="28" y="36" width="104" height="60" rx="18" fill="#F6F0E8"/><path d="M52 92v24l24-24z" fill="#F6F0E8"/><rect x="112" y="66" width="98" height="52" rx="18" fill="url(#sun)"/><path d="M188 114v20l-22-20z" fill="#F48263"/><g fill="#8C9BAF"><rect x="46" y="54" width="62" height="7" rx="3"/><rect x="46" y="70" width="42" height="7" rx="3"/></g></svg><h3>A free call</h3><p>30 minutes. You tell me what's going on, and I tell you what I'd fix first.</p></div>
    <div><svg viewBox="0 0 240 150" aria-hidden="true"><rect x="70" y="16" width="100" height="120" rx="10" fill="#F6F0E8"/><g fill="#8C9BAF"><rect x="86" y="36" width="66" height="7" rx="3"/><rect x="86" y="52" width="52" height="7" rx="3"/><rect x="86" y="68" width="60" height="7" rx="3"/></g><rect x="86" y="88" width="68" height="14" rx="7" fill="url(#sun)"/><path d="M88 122q10-14 18-2t20-6" stroke="#2A2C31" stroke-width="3" fill="none"/></svg><h3>One price, one deadline</h3><p>You see what's included, what it costs and when it's done before we start.</p></div>
    <div><svg viewBox="0 0 240 150" aria-hidden="true"><rect x="38" y="22" width="164" height="98" rx="12" fill="#121316"/><rect x="46" y="30" width="100" height="82" rx="6" fill="#F6F0E8"/><rect x="152" y="30" width="42" height="38" rx="6" fill="#8C9BAF"/><rect x="152" y="74" width="42" height="38" rx="6" fill="#FFA36C"/><g fill="#2A2C31"><circle cx="173" cy="44" r="7"/><path d="M161 68a12 12 0 0 1 24 0z"/><circle cx="173" cy="88" r="7"/><path d="M161 112a12 12 0 0 1 24 0z"/></g><rect x="60" y="78" width="56" height="18" rx="9" fill="url(#sun)"/><path d="M98 84l24 22-11 1-5 10z" fill="#2A2C31" stroke="#fff" stroke-width="2"/><rect x="60" y="46" width="66" height="7" rx="3" fill="#8C9BAF"/><path d="M24 126h192" stroke="#F6F0E8" stroke-width="7" stroke-linecap="round"/></svg><h3>One call a week</h3><p>We share a screen and you do the clicking. I answer questions in between.</p></div>
    <div><svg viewBox="0 0 240 150" aria-hidden="true"><circle cx="82" cy="75" r="34" fill="none" stroke="url(#sun)" stroke-width="15"/><path d="M116 75h82M170 75v24M192 75v20" stroke="#FFA36C" stroke-width="13" stroke-linecap="round" fill="none"/></svg><h3>It's yours</h3><p>You get the logins, the instructions and a system you know how to run.</p></div>
  </div>
</section>

<!-- 11. Who owns what -->
<section class="scene" data-set="questions" data-name="What you own" id="s-what-you-own">
  <div class="intro"><h2>Everything is in your name</h2><p>If we stop working together, it all keeps running and you keep all of it. You pay the software companies directly, so there's no bill going through me.</p></div>
  <div class="own"><div class="mid"><span data-biz></span><small>You hold every login</small></div>
    <div class="thing l"><b>Web address</b>Like yourbusiness.com. <em>Paid yearly</em></div><div class="thing"><b>Landing page</b>The page and its words. <em>Free or monthly, depends where it lives</em></div>
    <div class="thing l"><b>Form and customer list</b>Every name and request. <em>Free to start, paid as you add more</em></div><div class="thing"><b>Automation</b>The rules that connect it. <em>Usually monthly</em></div>
    <div class="thing l"><b>Google profile</b>Your listing and reviews. <em>Free</em></div><div class="thing"><b>Instructions</b>How to run it and change it. <em>Included</em></div></div>
</section>

<!-- Bottom bar: the stops in the set you're showing -->
<nav aria-label="Screens"><button class="quiet" id="back">Back</button><div id="stops"></div><button class="go" id="forward">Next</button></nav>
`;
