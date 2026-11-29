var currentUser = sessionStorage.getItem("invigilatorId");
if(!currentUser){
  window.location.href = "invigilator.login.html";
}

var exams = {
  1:{course:"Database Systems",    date:"Tue, Nov 25, 2026", time:"12:30 PM - 3:00 PM",  room:"B-201", status:"Upcoming",  checked:false, done:false},
  2:{course:"Software Engineering",date:"Wed, Nov 26, 2026", time:"10:00 AM - 12:30 PM", room:"B-105", status:"Upcoming",  checked:false, done:false},
  3:{course:"Computer Networks",   date:"Thu, Nov 27, 2026", time:"12:30 PM - 3:00 PM",  room:"C-301", status:"Confirmed", checked:true,  done:false},
  4:{course:"Operating Systems",   date:"Sun, Nov 15, 2026", time:"9:00 AM - 11:00 AM",  room:"A-110", status:"Completed", checked:true,  done:true}
};

var saved = JSON.parse(sessionStorage.getItem("examState") || "{}");
Object.keys(saved).forEach(function(k){
  if(exams[k]){
    exams[k].checked = saved[k].checked;
    exams[k].status  = saved[k].status;
    exams[k].done    = saved[k].done;
  }
});

var students = [
  {id:"22B2022", name:"Ahmad Al-Salem"},
  {id:"20A2023", name:"Rana Al-Khatib"},
  {id:"21B2045", name:"Omar Al-Masri"},
  {id:"22A2077", name:"Lina Al-Hassan"},
  {id:"21A2050", name:"Yousef Al-Rashid"}
];

function $(id){ return document.getElementById(id); }

function esc(s){
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function toast(m){
  var t = $("toast");
  t.textContent = m;
  t.style.display = "block";
  setTimeout(function(){ t.style.display = "none"; }, 2500);
}

function logout(){
  sessionStorage.removeItem("invigilatorId");
  window.location.href = "invigilator.login.html";
}

function saveExamState(){
  var s = {};
  Object.keys(exams).forEach(function(k){
    s[k] = {checked:exams[k].checked, status:exams[k].status, done:exams[k].done};
  });
  sessionStorage.setItem("examState", JSON.stringify(s));
}

function showMsg(t){
  $("content").style.display = "none";
  $("msgBox").style.display = "block";
  $("msgBox").textContent = t;
}

var id = new URLSearchParams(window.location.search).get("id");
if(!id){
  Object.keys(exams).forEach(function(k){
    if(!id && exams[k].checked && !exams[k].done){ id = k; }
  });
}
var d = exams[id];

var all = JSON.parse(sessionStorage.getItem("attendanceData") || "{}");
var rec = null;
if(d){
  if(!all[id]){ all[id] = {marks:{}, extra:[], submitted:false}; }
  rec = all[id];
}

function persist(){
  sessionStorage.setItem("attendanceData", JSON.stringify(all));
}

function allStudents(){
  return students.concat(rec.extra);
}

function isLocked(){
  return d.done || rec.submitted;
}

function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

function mark(i, value){
  if(isLocked()){ return; }
  var s = allStudents()[i];
  rec.marks[s.id] = value;
  persist();
  $("attErr").textContent = "";
  render();
}

function toggleAdd(){
  var b = $("addBox");
  b.style.display = (b.style.display === "none") ? "grid" : "none";
}

function addStudent(){
  if(isLocked()){ return; }
  var sid = $("nsId").value.trim();
  var nm = $("nsName").value.trim();
  var note = $("nsNote").value.trim();
  if(!sid || !nm){
    $("attErr").textContent = "Student ID and name are required.";
    return;
  }
  rec.extra.push({id:sid, name:nm, note:note || "Not on list"});
  persist();
  $("nsId").value = ""; $("nsName").value = ""; $("nsNote").value = "";
  $("attErr").textContent = "";
  render();
}


function submitAtt(){
  if(isLocked()){ return; }
  var missing = allStudents().filter(function(s){ return !rec.marks[s.id]; }).length;
  if(missing > 0){
    $("attErr").textContent = "Please mark all students (" + missing + " remaining).";
    return;
  }
  rec.submitted = true;
  persist();
  d.done = true;
  d.status = "Completed";
  saveExamState();
  toast("Attendance submitted");
  render();
  setTimeout(function(){ window.location.href = "invigilator.my-assignments.html"; }, 1200);
}


function render(){
  var list = allStudents();
  var locked = isLocked();

  $("uname").textContent = currentUser;
  $("course").textContent = d.course;
  $("when").textContent = d.date + " · " + d.time;
  $("room").textContent = d.room;
  $("count").textContent = list.length;

  var html = "";
  list.forEach(function(s, i){
    var v = rec.marks[s.id] || "";
    html += '<tr>';
    html += '<td>' + (i + 1) + '</td>';
    html += '<td>' + esc(s.id) + '</td>';
    html += '<td>' + esc(s.name) + (s.note ? ' <span class="nt">(' + esc(s.note) + ')</span>' : '') + '</td>';
    html += '<td><div class="opts">';
    ["present", "absent", "late"].forEach(function(o){
      var sel = (v === o);
      html += '<label class="opt ' + o + (sel ? ' sel' : '') + '">';
      html += '<input type="radio" name="s' + i + '" ' + (sel ? 'checked ' : '') + (locked ? 'disabled ' : '') + 'onchange="mark(' + i + ',\'' + o + '\')">';
      html += cap(o) + '</label>';
    });
    html += '</div></td>';
    html += '</tr>';
  });
  $("rows").innerHTML = html;

  $("attCard").className = "att-card" + (locked ? " locked" : "");
  $("submitBtn").disabled = locked;
  $("submitBtn").textContent = locked ? "✔ Attendance submitted" : "✔ Submit Attendance";
  $("addLink").style.display = locked ? "none" : "inline-block";
  if(locked){ $("addBox").style.display = "none"; }
}


if(!d){
  showMsg("Confirm check-in for an exam first, then take attendance.");
} else if(!d.checked){
  showMsg("Confirm check-in for " + d.course + " first.");
} else {
  render();
}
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