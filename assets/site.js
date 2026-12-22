(function(){
  var demos=[{u:"example-restaurant.co.uk",n:"Example restaurant",h:"Fresh food, ordered in two taps.",p:"Seasonal menus, table booking and takeaway in one place.",b:"Order now",a:"#c8442b",c:"#fff1e6",d:"#f0a35e"},{u:"example-homes.co.uk",n:"Example estate agent",h:"Find the right home faster.",p:"New listings, clear photos and a simple way to book a viewing.",b:"Search homes",a:"#0f6b5c",c:"#e6f5f1",d:"#7fd1b8"},{u:"example-clinic.co.uk",n:"Example clinic",h:"Book care without the phone tag.",p:"Appointments, repeat visits and answers when you need them.",b:"Book a visit",a:"#2d4fd6",c:"#e8eefc",d:"#8fb0ff"}];
  var tabs=document.getElementById("tabs");
  if(tabs){
    var names=["Restaurant","Property","Clinic"],k=0,timer;
    tabs.innerHTML=names.map(function(n,i){return '<button type="button" data-i="'+i+'">'+n+'</button>'}).join("");
    function show(i){
      var d=demos[i],s=document.getElementById("site");
      s.style.setProperty("--s1",d.a);s.style.setProperty("--s2",d.c);s.style.setProperty("--s3",d.d);
      document.getElementById("u").textContent=d.u;
      document.getElementById("sn").textContent=d.n;
      document.getElementById("sh").textContent=d.h;
      document.getElementById("sp").textContent=d.p;
      document.getElementById("sb").textContent=d.b;
      [].forEach.call(tabs.children,function(b,j){b.setAttribute("aria-selected",j===i?"true":"false")});
    }
    tabs.onclick=function(e){if(e.target.dataset.i){clearInterval(timer);show(+e.target.dataset.i)}};
    show(0);
    if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){timer=setInterval(function(){k=(k+1)%3;show(k)},4500)}
  }
  function calc(){
    var out=document.getElementById("rout"); if(!out) return;
    var n=(+document.getElementById("r1").value||0)*(+document.getElementById("r2").value||0)*(+document.getElementById("r3").value||0)*52;
    out.textContent="£"+Math.round(n).toLocaleString("en-GB");
  }
  ["r1","r2","r3"].forEach(function(id){var el=document.getElementById(id); if(el) el.oninput=calc});
  calc();
  var flt=document.getElementById("flt");
  if(flt){
    var sectors=["All","Restaurants","Healthcare","Property","Logistics","Retail","Education"];
    flt.innerHTML=sectors.map(function(s){return '<button type="button">'+s+'</button>'}).join("");
    function ports(f){
      [].forEach.call(document.querySelectorAll("#ports article"),function(card){
        card.hidden=f!=="All"&&card.dataset.sector!==f;
      });
      [].forEach.call(flt.children,function(b){b.setAttribute("aria-pressed",b.textContent===f?"true":"false")});
    }
    flt.onclick=function(e){if(e.target.tagName==="BUTTON")ports(e.target.textContent)};
    ports("All");
  }
  var blog=document.getElementById("blogflt");
  if(blog){
    function applyBlog(f){
      [].forEach.call(document.querySelectorAll(".blog-grid [data-category]"),function(card){
        card.hidden=f!=="all"&&card.dataset.category!==f;
      });
      [].forEach.call(blog.querySelectorAll("button"),function(b){
        b.setAttribute("aria-pressed",b.dataset.blogFilter===f?"true":"false");
      });
    }
    blog.onclick=function(e){
      var b=e.target.closest("button");
      if(b&&b.dataset.blogFilter) applyBlog(b.dataset.blogFilter);
    };
    applyBlog("all");
  }
  function enquiryMailto(f,payload){
    var lines=[];
    Object.keys(payload).forEach(function(k){
      if(k.charAt(0)!=="_"&&payload[k]) lines.push(k+": "+payload[k]);
    });
    return "mailto:chris@mortify.co.uk?subject="+encodeURIComponent(f.dataset.subject)+"&body="+encodeURIComponent(lines.join("\n"));
  }
  function enquiryFailed(status,href){
    status.textContent="That did not send. Email ";
    var a=document.createElement("a");
    a.className="l";
    a.href=href;
    a.textContent="chris@mortify.co.uk";
    status.appendChild(a);
    status.appendChild(document.createTextNode(" instead."));
  }
  [].forEach.call(document.querySelectorAll("form[data-subject]"),function(f){
    var status=f.querySelector("[data-form-status]");
    var button=f.querySelector("button[type=submit]");
    f.onsubmit=function(e){
      e.preventDefault();
      var honey=f.querySelector("[name=_honey]");
      if(honey&&honey.value){
        if(status) status.textContent="Sent. We'll reply to the email address you gave.";
        f.reset();
        return;
      }
      var payload={_subject:f.dataset.subject,_template:"table",_captcha:"false"};
      new FormData(f).forEach(function(v,k){
        if(!k||k.charAt(0)==="_") return;
        v=String(v).trim();
        if(!v) return;
        payload[k]=payload[k]?payload[k]+", "+v:v;
      });
      if(payload.Email) payload._replyto=payload.Email;
      payload._url=location.href;
      if(button) button.disabled=true;
      if(status) status.textContent="Sending\u2026";
      var ctrl=new AbortController();
      var timer=setTimeout(function(){ctrl.abort();},10000);
      fetch("https://formsubmit.co/ajax/chris@mortify.co.uk",{
        method:"POST",
        headers:{"Content-Type":"application/json","Accept":"application/json"},
        body:JSON.stringify(payload),
        signal:ctrl.signal
      }).then(function(r){
        return r.json().catch(function(){return {success:"false"}};
      }).then(function(body){
        clearTimeout(timer);
        var ok=String(body&&body.success)==="true";
        var msg=body&&body.message?String(body.message):"";
        var held=msg.toLowerCase().indexOf("activation")!==-1;
        if(ok||held){
          var next=f.querySelector("input[name=_next]");
          if(next&&next.value) location.href=next.value;
          else if(status) status.textContent="Sent. We'll reply to the email address you gave.";
          f.reset();
        }else if(status){
          enquiryFailed(status,enquiryMailto(f,payload));
        }
      }).catch(function(err){
        clearTimeout(timer);
        if(err.name==="AbortError"){
          f.removeEventListener("submit",f.onsubmit);
          f.onsubmit=null;
          f.submit();
          return;
        }
        if(status) enquiryFailed(status,enquiryMailto(f,payload));
      }).then(function(){
        if(button) button.disabled=false;
      });
    };
  });
  var header=document.querySelector("header");
  var menuBtn=document.querySelector(".menu-btn");
  var nav=document.getElementById("site-nav");
  if(header&&menuBtn&&nav){
    function setOpen(open){
      header.classList.toggle("is-open",open);
      menuBtn.setAttribute("aria-expanded",open?"true":"false");
      menuBtn.textContent=open?"Close":"Menu";
    }
    menuBtn.addEventListener("click",function(){
      setOpen(menuBtn.getAttribute("aria-expanded")!=="true");
    });
    document.addEventListener("keydown",function(e){
      if(e.key==="Escape") setOpen(false);
    });
    nav.addEventListener("click",function(e){
      if(e.target.tagName==="A"&&window.matchMedia("(max-width:900px)").matches) setOpen(false);
    });
    var mq=window.matchMedia("(min-width:901px)");
    function onMq(e){if(e.matches) setOpen(false)}
    if(mq.addEventListener) mq.addEventListener("change",onMq);
    else if(mq.addListener) mq.addListener(onMq);
  }
  var mon=document.getElementById("monitor");
  if(mon){
    var items=[].slice.call(mon.querySelectorAll("[data-check]"));
    var note=document.getElementById("mon-note");
    function timeNow(){return new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});}
    function set(it,state){
      var dot=it.querySelector(".dot");
      var time=it.querySelector(".time");
      var now=timeNow();
      dot.className="dot";
      if(state==="ok"){dot.classList.add("ok");dot.setAttribute("aria-label","OK");time.textContent="OK · "+now;}
      else if(state==="down"){dot.classList.add("down");dot.setAttribute("aria-label","Down");time.textContent="Down · "+now;}
      else{dot.classList.add("unknown");dot.setAttribute("aria-label","Unable to check");time.textContent="–";}
      if(note) note.textContent="Last checked: "+now;
    }
    function isCrossOrigin(url){
      try{return new URL(url,location.href).origin!==location.origin;}catch(e){return false;}
    }
    items.forEach(function(it){set(it,"unknown");});
    function check(){items.forEach(function(it){
      var path=it.getAttribute("data-check");
      if(isCrossOrigin(path)){
        /* Cross-origin portal. Prefer a readable CORS response (accurate
           status). If a network-level failure occurs (portal host has no
           CORS headers yet), fall back to an opaque no-cors probe:
           a resolved response means the host answered. */
        fetch(path,{cache:"no-store"}).then(function(r){set(it,r.ok?"ok":"down");}).catch(function(){
          fetch(path,{mode:"no-cors",cache:"no-store"}).then(function(){set(it,"ok");}).catch(function(){set(it,"down");});
        });
      }else{
        fetch(path,{cache:"no-store"}).then(function(r){set(it,r.ok?"ok":"down");}).catch(function(){set(it,"unknown");});
      }
    });}
    check();
    setInterval(check,60000);
  }
})();
