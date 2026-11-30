/* Karpos Consulting: send a form to HubSpot with the Forms API (portal 247909900).
   kSubmit(formId, {property_name: value, ...}) resolves on success and throws a readable Error on failure.
   Field names must match HubSpot contact property internal names exactly. */
(function(){
  var PORTAL = "247909900";
  function cookie(name){
    var m = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
    return m ? decodeURIComponent(m[1]) : "";
  }
  window.kSubmit = async function(formId, data){
    var fields = Object.keys(data)
      .filter(function(k){ var v = data[k]; return v !== undefined && v !== null && String(v).trim() !== ""; })
      .map(function(k){ return { name: k, value: String(data[k]) }; });
    var context = { pageUri: location.href, pageName: document.title };
    var hutk = cookie("hubspotutk");
    if (hutk) context.hutk = hutk;
    var res;
    try {
      res = await fetch("https://api.hsforms.com/submissions/v3/integration/submit/" + PORTAL + "/" + formId, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: fields, context: context })
      });
    } catch (e) {
      throw new Error("We couldn't reach our form service. Check your connection and try again.");
    }
    if (!res.ok) {
      var detail = "";
      try { var j = await res.json(); detail = (j.errors || []).map(function(e){ return e.message; }).join(" "); } catch (e) {}
      if (window.console) console.error("HubSpot form " + formId + " failed (" + res.status + "): " + detail);
      throw new Error("Something went wrong sending your answers. Please try again, or email alex@karposconsulting.com and I'll take care of it.");
    }
    try { return await res.json(); } catch (e) { return {}; }
  };
})();
