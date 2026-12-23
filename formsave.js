/* ==========================================================================
   formsave.js : remembers answers on the long forms
   --------------------------------------------------------------------------
   What it does:
     The intake, onboarding and brand forms take 10+ minutes. If someone
     closes the page, loses signal or gets a phone call halfway through, their
     answers are still there when they come back on the same device.
   How it works:
     Answers are kept in the visitor's own browser only (nothing is sent to
     Karpos until they hit the send button). They're erased when the form is
     sent, when they press "Start over", or after 7 days.
   How to use it (see the bottom of intake.html):
     var saved = kFormSave({ key, form, email, get, set, render });
       - key    = a name for this form, like "intake"
       - email  = the email in the page link, if there is one. Saved answers
                  that belong to a different email are thrown away.
       - get    = returns { order: [...], i: number } (the steps, and the step they're on)
       - set    = puts those two back
       - render = draws the current step
     saved.clear() erases the answers (call it after the form is sent).
   Safe to change:
     DAYS_TO_KEEP and the wording of the "picked up" note
   ========================================================================== */
window.kFormSave = function(options){
  var DAYS_TO_KEEP = 7;
  var storageName = "kp_form_" + options.key;
  var form = options.form;
  var isRestoring = false, isDone = false;

  // Private browsing can block storage. The form still works, it just won't remember.
  function read(){ try { return JSON.parse(localStorage.getItem(storageName)); } catch (e) { return null; } }
  function erase(){ try { localStorage.removeItem(storageName); } catch (e) {} }

  // Every answer on the page, by question name. Skips the hidden spam-trap field.
  function currentAnswers(){
    var answers = {};
    form.querySelectorAll("input[name],select[name],textarea[name]").forEach(function(field){
      if (field.closest("[aria-hidden='true']")) return;
      if (field.type === "checkbox" || field.type === "radio"){
        if (!answers[field.name]) answers[field.name] = [];
        if (field.checked) answers[field.name].push(field.value);
      } else answers[field.name] = field.value;
    });
    return answers;
  }

  function save(){
    if (isRestoring || isDone) return;
    var steps = options.get();
    try { localStorage.setItem(storageName, JSON.stringify({ savedAt: Date.now(), who: options.email || "", order: steps.order, i: steps.i, answers: currentAnswers() })); } catch (e) {}
  }

  function putBack(saved){
    isRestoring = true;
    // Draw every step they had opened, so there's somewhere to put the answers
    for (var step = 0; step <= saved.i; step++){ options.set(saved.order, step); options.render(); }
    Object.keys(saved.answers).forEach(function(name){
      var value = saved.answers[name];
      form.querySelectorAll('[name="' + name + '"]').forEach(function(field){
        if (field.type === "checkbox" || field.type === "radio") field.checked = value.indexOf(field.value) > -1;
        else field.value = value;
      });
    });
    options.render();   // shows or hides the follow-up questions to match
    isRestoring = false;

    var note = document.createElement("p");
    note.className = "prefilled";
    note.style.cssText = "display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;margin:0 0 16px";
    note.innerHTML = '<span>Welcome back! Your answers are right where you left them.</span><button type="button" style="font:inherit;background:none;border:0;padding:8px 0;color:inherit;text-decoration:underline;cursor:pointer">Start over</button>';
    note.querySelector("button").addEventListener("click", function(){ isDone = true; erase(); location.reload(); });
    form.insertBefore(note, form.firstChild);
  }

  var saved = read();
  var typed = function(answers){ return Object.keys(answers || {}).some(function(name){ return answers[name].length > 0; }); };
  var savedEmail = saved && saved.answers ? (saved.answers.email || saved.answers.ob_main_email || saved.answers.br_email || saved.who || "") : "";
  var isTooOld = saved && Date.now() - saved.savedAt > DAYS_TO_KEEP * 24 * 60 * 60 * 1000;
  var isSomeoneElse = options.email && savedEmail && options.email.toLowerCase() !== savedEmail.toLowerCase();

  if (saved && !isTooOld && !isSomeoneElse && saved.order && typed(saved.answers)){
    try { putBack(saved); } catch (e) { isRestoring = false; erase(); }
  } else if (saved) erase();

  form.addEventListener("input", save);
  form.addEventListener("change", save);
  form.addEventListener("click", function(clickEvent){ if (clickEvent.target.closest("#next,#back")) setTimeout(save, 0); });
  return { clear: function(){ isDone = true; erase(); } };
};
