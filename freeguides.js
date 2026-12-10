/* Karpos Consulting: free guide sign-up.
   Any button with data-free-guide opens a short form (first name + email), sends it to the
   HubSpot "Free Guide Request" form, then shows the download link. The guide is never held back:
   if HubSpot can't be reached, the link still shows. Needs forms.js on the page. */
(function(){
  var FORM = "4f7381bb-398c-40c2-9cf7-cec1f09e80c8"; /* HubSpot "Free Guide Request" form id goes here */
  var css = ''
    + '.fg-bg{position:fixed;inset:0;background:rgba(42,44,49,.55);display:flex;align-items:center;justify-content:center;padding:16px;z-index:1000}'
    + '.fg{background:#fff;border-radius:20px;max-width:440px;width:100%;padding:28px 26px 24px;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.25)}'
    + '.fg::before{content:"";position:absolute;inset:0 0 auto 0;height:6px;border-radius:20px 20px 0 0;background:linear-gradient(110deg,#E8504A,#FFA36C)}'
    + '.fg h2{font-family:var(--f-display,serif);font-weight:400;font-size:26px;line-height:1.15;margin:4px 0 6px}'
    + '.fg p{color:var(--muted,#5A4E47);margin:0 0 16px;font-size:15px;line-height:1.5}'
    + '.fg label{display:block;font-size:14px;margin:0 0 6px}'
    + '.fg input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px 14px;border:1.5px solid #EBD8C6;border-radius:12px;margin-bottom:14px}'
    + '.fg .go{font:inherit;font-weight:500;border:0;border-radius:999px;padding:13px 22px;background:linear-gradient(110deg,#E8504A,#FFA36C);color:#2A2C31;cursor:pointer;text-decoration:none;display:inline-block}'
    + '.fg .x{position:absolute;top:12px;right:14px;border:0;background:none;font-size:24px;line-height:1;cursor:pointer;color:#5A4E47}'
    + '.fg .err{color:#A3352B;font-size:14px;margin:-6px 0 12px}'
    + '.fg .fine{font-size:12.5px;color:#5A4E47;margin:14px 0 0}';
  var st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function open(btn){
    var name=btn.getAttribute("data-free-guide"), url=btn.getAttribute("data-url");
    var bg=document.createElement("div"); bg.className="fg-bg";
    bg.innerHTML='<div class="fg" role="dialog" aria-modal="true" aria-labelledby="fg-h"><button class="x" type="button" aria-label="Close">&times;</button>'
      +'<h2 id="fg-h">'+esc(name)+'</h2><p>Free. Tell me where to send it and you can open it right away.</p>'
      +'<form novalidate><label for="fg-n">First name</label><input id="fg-n" type="text" autocomplete="given-name">'
      +'<label for="fg-e">Email</label><input id="fg-e" type="email" autocomplete="email"><p class="err" hidden></p>'
      +'<button class="go" type="submit">Get the free guide</button>'
      +'<p class="fine">You\'ll get the guide, a few short follow-up emails and my weekly email with practical tips. Unsubscribe anytime.</p></form></div>';
    document.body.appendChild(bg);
    var close=function(){bg.remove();document.removeEventListener("keydown",onKey);btn.focus();};
    var onKey=function(e){if(e.key==="Escape")close();};
    document.addEventListener("keydown",onKey);
    bg.addEventListener("click",function(e){if(e.target===bg)close();});
    bg.querySelector(".x").addEventListener("click",close);
    var f=bg.querySelector("form"), err=bg.querySelector(".err");
    bg.querySelector("#fg-n").focus();
    f.addEventListener("submit",function(e){
      e.preventDefault();
      var n=bg.querySelector("#fg-n").value.trim(), m=bg.querySelector("#fg-e").value.trim();
      var miss=!n?"Add your first name.":!/^\S+@\S+\.\S+$/.test(m)?"That email looks incomplete. Example: name@business.com":"";
      if(miss){err.textContent=miss;err.hidden=false;return;}
      err.hidden=true; var b=f.querySelector(".go"); b.disabled=true; b.textContent="Sending...";
      var done=function(){
        if(window.kTrack)kTrack("generate_lead",{form:"free_guide",guide:name});
        bg.querySelector(".fg").innerHTML='<button class="x" type="button" aria-label="Close">&times;</button><h2>It\'s yours, '+esc(n)+'!</h2>'
          +'<p>Open it now and save a copy. If you get stuck on anything in it, book a free call and we\'ll work through it together.</p>'
          +'<a class="go" href="'+esc(url)+'" target="_blank" rel="noopener" data-track="guide_download" data-guide="'+esc(name)+'">Open '+esc(name)+'</a>';
        bg.querySelector(".x").addEventListener("click",close);
      };
      if(!FORM||!window.kSubmit){done();return;}
      kSubmit(FORM,{firstname:n,email:m,lead_source:"free_download",free_guide:name}).then(done).catch(done);
    });
  }
  document.addEventListener("click",function(e){
    var b=e.target.closest&&e.target.closest("[data-free-guide]");
    if(b){e.preventDefault();open(b);}
  });
})();
