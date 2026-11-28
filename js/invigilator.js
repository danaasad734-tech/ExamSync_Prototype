
var exams = [
  {id:1, course:"Database Systems", date:"Tue, Nov 25, 2026", time:"12:30 PM - 3:00 PM", room:"B-201", status:"Upcoming", checked:false, done:false},
  {id:2, course:"Software Engineering", date:"Wed, Nov 26, 2026", time:"10:00 AM - 12:30 PM", room:"B-105", status:"Upcoming", checked:false, done:false},
  {id:3, course:"Computer Networks", date:"Thu, Nov 27, 2026", time:"12:30 PM - 3:00 PM", room:"C-301", status:"Confirmed", checked:true, done:false},
  {id:4, course:"Operating Systems", date:"Sun, Nov 15, 2026", time:"9:00 AM - 11:00 AM", room:"A-110", status:"Completed", checked:true, done:true}
];

var students = [
  {id:"2332838", name:"Dana Asad"},
  {id:"2439394", name:"Rama Alzaqzouq"},
  {id:"2439392", name:"Yusra Zidan"},
  {id:"2338978", name:"Sara Al-aqaileh"}
];

var attendance = {};
var swaps = [];
var notifs = [
  {t:"New assignment: Database Systems, Nov 25, Room B-201", unread:true},
  {t:"Exam time updated: Software Engineering now 10:00 AM", unread:true}
];
var filter = "Upcoming";
var fails = 0;
var lockedUntil = 0;

function $(id){ return document.getElementById(id); }

function toast(m){
  var t = $("toast");
  t.textContent = m;
  t.style.display = "block";
  setTimeout(function(){ t.style.display = "none"; }, 2500);
}

// ---------- UC-INV-01: Login ----------
function login(){
  if(Date.now() < lockedUntil){
    $("err").textContent = "Account locked. Try again later.";
    return;
  }
  var id = $("uid").value.trim();
  var pw = $("pw").value;
  if(id && pw === "1234"){
    fails = 0;
    $("login").classList.add("hidden");
    $("uname").textContent = id;
    $("pName").textContent = id;
    render();
  } else {
    fails++;
    $("err").textContent = "Wrong ID or password.";
    if(fails >= 5){
      lockedUntil = Date.now() + 30000;
      fails = 0;
      $("err").textContent = "Locked after 5 failed attempts (30s).";
    }
  }
}

function logout(){
  $("login").classList.remove("hidden");
  $("pw").value = "";
  $("err").textContent = "";
}

// ---------- التنقل بين الصفحات ----------
var navs = document.querySelectorAll(".nav[data-p]");
navs.forEach(function(n){
  n.onclick = function(){
    document.querySelectorAll(".nav").forEach(function(x){ x.classList.remove("active"); });
    n.classList.add("active");
    document.querySelectorAll(".page").forEach(function(p){ p.classList.add("hidden"); });
    $(n.dataset.p).classList.remove("hidden");
    if(n.dataset.p === "notif"){
      notifs.forEach(function(x){ x.unread = false; });
      render();
    }
    if(n.dataset.p === "attend"){ renderAtt(); }
  };
});

var tabs = document.querySelectorAll(".tab");
tabs.forEach(function(t){
  t.onclick = function(){
    tabs.forEach(function(x){ x.classList.remove("active"); });
    t.classList.add("active");
    filter = t.dataset.f;
    renderList();
  };
});

// ---------- UC-INV-02: View assigned exams ----------
function renderList(){
  var count = 0;
  exams.forEach(function(e){ if(!e.done){ count++; } });
  $("cnt").textContent = count;

  var html = "";
  exams.forEach(function(e){
    var show = false;
    if(filter === "All"){ show = true; }
    else if(filter === "Completed"){ show = e.done; }
    else { show = !e.done; }
    if(!show){ return; }

    var btn = "";
    if(!e.done && !e.checked){
      btn = '<button class="act" onclick="checkIn(' + e.id + ')">Confirm check-in</button>';
    }
    html += '<div class="card">';
    html += '<div class="ic">🎓</div>';
    html += '<div class="info">';
    html += '<h3>' + e.course + '</h3>';
    html += '<small>' + e.date + ' · ' + e.time + '</small>';
    html += '<small>Room: <b>' + e.room + '</b></small>';
    html += '</div>';
    html += btn;
    html += '<span class="badge ' + e.status + '">' + e.status + '</span>';
    html += '</div>';
  });

  if(html === ""){ html = '<div class="note">No exams in this list.</div>'; }
  $("list").innerHTML = html;
}

// ---------- UC-INV-03: Confirm check-in ----------
function checkIn(id){
  var e = exams.find(function(x){ return x.id === id; });
  e.checked = true;
  e.status = "Confirmed";
  notifs.unshift({t:"Check-in confirmed for " + e.course, unread:true});
  toast("Check-in confirmed");
  render();
}

// ---------- UC-INV-05: Take attendance ----------
function setAtt(examId, studentId, value){
  attendance[examId][studentId] = value;
}

function renderAtt(){
  var ok = exams.filter(function(e){ return e.checked && !e.done; });

  var options = "";
  ok.forEach(function(e){
    options += '<option value="' + e.id + '">' + e.course + ' - ' + e.room + '</option>';
  });
  var current = $("attExam").value;
  $("attExam").innerHTML = options;
  if(current){ $("attExam").value = current; }

  if(ok.length === 0){
    $("attBox").innerHTML = '<div class="note">Confirm check-in for an exam first.</div>';
    return;
  }

  var id = Number($("attExam").value);
  if(!attendance[id]){ attendance[id] = {}; }

  var rows = "";
  students.forEach(function(s){
    var checked = attendance[id][s.id] ? "checked" : "";
    rows += '<tr>';
    rows += '<td>' + s.id + '</td>';
    rows += '<td>' + s.name + '</td>';
    rows += '<td><input type="checkbox" ' + checked + ' onchange="setAtt(' + id + ',\'' + s.id + '\',this.checked)"></td>';
    rows += '</tr>';
  });

  var html = '<table><tr><th>ID</th><th>Name</th><th>Present</th></tr>' + rows + '</table>';
  html += '<button class="act" style="margin-top:12px" onclick="saveAtt(' + id + ')">Save attendance</button> ';
  html += '<button class="act sec" style="margin-top:12px" onclick="goIncident(' + id + ')">Report incident</button>';
  $("attBox").innerHTML = html;
}

function saveAtt(id){
  var e = exams.find(function(x){ return x.id === id; });
  e.done = true;
  e.status = "Completed";
  toast("Attendance saved, exam completed");
  render();
  renderAtt();
}

function goIncident(id){
  document.querySelector('[data-p="incident"]').click();
  $("incExam").value = id;
}

// ---------- UC-INV-06: Report incident ----------
function sendIncident(){
  if($("incDesc").value.trim() === ""){
    $("incErr").textContent = "Description is required.";
    return;
  }
  $("incErr").textContent = "";
  toast("Incident sent to the doctor");
  $("incDesc").value = "";
  $("incStu").value = "";
}

// ---------- UC-INV-07: Request swap ----------
function sendSwap(){
  if($("swReason").value.trim() === ""){
    $("swErr").textContent = "Reason is required.";
    return;
  }
  $("swErr").textContent = "";
  var e = exams.find(function(x){ return x.id == $("swExam").value; });
  swaps.push({course:e.course, status:"Pending"});
  $("swReason").value = "";
  toast("Swap request submitted");
  renderSwaps();
}

function renderSwaps(){
  var html = '<tr><th>Exam</th><th>Status</th></tr>';
  swaps.forEach(function(s){
    html += '<tr><td>' + s.course + '</td><td>' + s.status + '</td></tr>';
  });
  $("swTable").innerHTML = html;
}

// ---------- UC-INV-04: Notifications ----------
function renderNotifs(){
  var unread = notifs.filter(function(n){ return n.unread; }).length;
  $("nb").textContent = unread;
  $("nb").style.display = unread ? "" : "none";

  var html = "";
  notifs.forEach(function(n){
    html += '<div class="note">' + (n.unread ? "🔵 " : "") + n.t + '</div>';
  });
  $("nList").innerHTML = html;
}

function fillSelects(){
  var options = "";
  exams.forEach(function(e){
    if(!e.done){
      options += '<option value="' + e.id + '">' + e.course + '</option>';
    }
  });
  $("incExam").innerHTML = options;
  $("swExam").innerHTML = options;
}

function render(){
  renderList();
  renderNotifs();
  fillSelects();
  renderSwaps();
}

render();