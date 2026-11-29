var currentUser = sessionStorage.getItem("invigilatorId");
if(!currentUser){
  window.location.href = "invigilator.login.html";
}

var ENFORCE_WINDOW = false;
var OPEN_BEFORE_MIN = 60;

var details = {
  1:{course:"Database Systems",   code:"CS341", section:"A", date:"Tue, Nov 25, 2026", time:"12:30 PM - 3:00 PM",  room:"B-201", building:"Science Building",     capacity:40, status:"Upcoming",  checked:false, done:false},
  2:{course:"Software Engineering",code:"CS351", section:"B", date:"Wed, Nov 26, 2026", time:"10:00 AM - 12:30 PM", room:"B-105", building:"Science Building",     capacity:60, status:"Upcoming",  checked:false, done:false},
  3:{course:"Computer Networks",  code:"CS361", section:"A", date:"Thu, Nov 27, 2026", time:"12:30 PM - 3:00 PM",  room:"C-301", building:"Engineering Building", capacity:50, status:"Confirmed", checked:true,  done:false},
  4:{course:"Operating Systems",  code:"CS331", section:"C", date:"Sun, Nov 15, 2026", time:"9:00 AM - 11:00 AM",  room:"A-110", building:"Main Building",        capacity:80, status:"Completed", checked:true,  done:true}
};

var saved = JSON.parse(sessionStorage.getItem("examState") || "{}");
Object.keys(saved).forEach(function(k){
  if(details[k]){
    details[k].checked = saved[k].checked;
    details[k].status  = saved[k].status;
    details[k].done    = saved[k].done;
  }
});

function $(id){ return document.getElementById(id); }

function toast(m){
  var t = $("toast");
  t.textContent = m;
  t.style.display = "block";
  setTimeout(function(){ t.style.display = "none"; }, 2500);
}

function saveState(){
  var s = {};
  Object.keys(details).forEach(function(k){
    s[k] = {checked:details[k].checked, status:details[k].status, done:details[k].done};
  });
  sessionStorage.setItem("examState", JSON.stringify(s));
}

function logout(){
  sessionStorage.removeItem("invigilatorId");
  window.location.href = "invigilator.login.html";
}

var id = new URLSearchParams(window.location.search).get("id") || "1";
var d = details[id];
if(!d){
  window.location.href = "invigilator.my-assignments.html";
}

function examTimes(){
  var p = d.time.split(" - ");
  return {start:new Date(d.date + " " + p[0]), end:new Date(d.date + " " + p[1])};
}

function checkIn(){
  if(d.done || d.checked){ return; }

  if(ENFORCE_WINDOW){
    var t = examTimes();
    var opens = new Date(t.start.getTime() - OPEN_BEFORE_MIN * 60000);
    var now = new Date();
    if(now < opens){
      $("ckMsg").textContent = "Check-in opens at " + opens.toLocaleString();
      return;
    }
    if(now > t.end){
      $("ckMsg").textContent = "Check-in is no longer available.";
      return;
    }
  }

  d.checked = true;
  d.status = "Confirmed";
  saveState();
  $("ckMsg").textContent = "";
  toast("Check-in confirmed");
  render();
}

function render(){
  if(!d){ return; }
  $("uname").textContent = currentUser;
  $("course").textContent = d.course;
  $("date").textContent = d.date;
  $("time").textContent = d.time;
  $("code").textContent = d.code;
  $("section").textContent = d.section;
  $("room").textContent = d.room;
  $("building").textContent = d.building;
  $("capacity").textContent = d.capacity;
  $("status").textContent = d.status;
  $("status").className = "badge " + d.status;

  var b = $("checkBtn");
  if(d.done){
    b.style.display = "none";
    $("ckMsg").textContent = "This exam is completed.";
  } else if(d.checked){
    b.disabled = true;
    b.classList.add("done");
    b.textContent = "✔ Checked in";
  }
}

render();
document.querySelectorAll(".nav").forEach(function(n){
  if(n.textContent.indexOf("Attendance") > -1){
    n.onclick = function(){ window.location.href = "invigilator.attendance.html"; };
  }
});
document.querySelectorAll(".nav").forEach(function(n){
  if(n.textContent.indexOf("Report Incident") > -1){
    n.onclick = function(){ window.location.href = "invigilator.incident.html"; };
  }
});
document.querySelectorAll(".nav").forEach(function(n){
  if(n.textContent.indexOf("Request Swap") > -1){
    n.onclick = function(){ window.location.href = "invigilator.swap.html"; };
  }
});
document.querySelectorAll(".nav").forEach(function(n){
  if(n.textContent.indexOf("Notifications") > -1){
    n.onclick = function(){ window.location.href = "invigilator.notifications.html"; };
  }
});