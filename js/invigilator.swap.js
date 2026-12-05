var currentUser = sessionStorage.getItem("invigilatorId");
if(!currentUser){
  window.location.href = "invigilator.login.html";
}

var exams = {
  1:{course:"Database Systems",    date:"Tue, Nov 25, 2026", room:"B-201", status:"Upcoming",  checked:false, done:false},
  2:{course:"Software Engineering",date:"Wed, Nov 26, 2026", room:"B-105", status:"Upcoming",  checked:false, done:false},
  3:{course:"Computer Networks",   date:"Thu, Nov 27, 2026", room:"C-301", status:"Confirmed", checked:true,  done:false},
  4:{course:"Operating Systems",   date:"Sun, Nov 15, 2026", room:"A-110", status:"Completed", checked:true,  done:true}
};

var saved = JSON.parse(sessionStorage.getItem("examState") || "{}");
Object.keys(saved).forEach(function(k){
  if(exams[k]){
    exams[k].checked = saved[k].checked;
    exams[k].status  = saved[k].status;
    exams[k].done    = saved[k].done;
  }
});

var invigilators = [
  {id:"inv1", name:"Ahmad Khalil"},
  {id:"inv2", name:"Mona Saleh"},
  {id:"inv3", name:"Omar Nasser"},
  {id:"inv4", name:"Hala Yousef"}
];

function esc(s){
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function getList(){ return JSON.parse(sessionStorage.getItem("swapRequests") || "[]"); }
function setList(l){ sessionStorage.setItem("swapRequests", JSON.stringify(l)); }

/* sends an in-app notification to another invigilator (the notifications page merges it) */
function notify(userId, type, title, text){
  var key = "swapNotifs_" + userId;
  var l = JSON.parse(sessionStorage.getItem(key) || "[]");
  l.unshift({type:type, title:title, text:text, ago:"Just now", unread:true});
  sessionStorage.setItem(key, JSON.stringify(l));
}

var owners = JSON.parse(sessionStorage.getItem("examOwners") || "{}");   /* exams already transferred */
Object.keys(exams).forEach(function(k){
  if(owners[k] && owners[k] !== currentUser){ delete exams[k]; }
});

function $(id){ return document.getElementById(id); }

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

function fillForm(){
  $("uname").textContent = currentUser;

  var options = "";
  Object.keys(exams).forEach(function(k){
    var e = exams[k];
    if(!e.done){
      options += '<option value="' + k + '">' + e.course + ' – ' + e.date + ' (' + e.room + ')</option>';
    }
  });
  if(options === ""){ options = '<option value="">No active exams</option>'; }
  $("swExam").innerHTML = options;

  var pre = new URLSearchParams(window.location.search).get("id");
  if(pre && exams[pre] && !exams[pre].done){ $("swExam").value = pre; }

  var rep = '<option value="">Select an invigilator</option>';
  invigilators.forEach(function(i){
    if(i.id !== currentUser){ rep += '<option value="' + i.id + '">' + i.name + ' (' + i.id + ')</option>'; }
  });
  $("swRep").innerHTML = rep;
}

function submitSwap(){
  var examId = $("swExam").value;
  var reason = $("swReason").value.trim();
  var repId = $("swRep").value;

  if(!examId){ $("swErr").textContent = "Please select an exam."; return; }
  if(!reason){ $("swErr").textContent = "Reason is required."; return; }
  if(!repId){ $("swErr").textContent = "Please select the replacement invigilator."; return; }

  var list = getList();

  var dup = list.some(function(r){ return r.examId === examId && r.requestedBy === currentUser && r.status === "Pending"; });
  if(dup){
    $("swErr").textContent = "You already have a pending swap request for this exam.";
    return;
  }
  $("swErr").textContent = "";

  var rep = invigilators.filter(function(i){ return i.id === repId; })[0];
  var e = exams[examId];

  list.push({
    id: "SW-" + String(Date.now()).slice(-6),
    examId: examId,
    course: e.course,
    date: e.date,
    room: e.room,
    reason: reason,
    replacement: rep.name,
    replacementId: rep.id,
    requestedBy: currentUser,
    status: "Pending",
    decisionReason: "",
    time: new Date().toLocaleString()
  });
  setList(list);

  notify(rep.id, "swapreq", "Swap Request",
    currentUser + " asked you to take over " + e.course + " on " + e.date + " (Room: " + e.room + "). Reason: " + reason);

  toast("Swap request submitted");
  $("swReason").value = "";
  $("swRep").value = "";
  renderLists();
}

/* the replacement accepts or rejects */
function decide(reqId, accept){
  var list = getList();
  var r = list.filter(function(x){ return x.id === reqId; })[0];
  if(!r || r.status !== "Pending"){ return; }

  if(accept){
    r.status = "Accepted";
    var o = JSON.parse(sessionStorage.getItem("examOwners") || "{}");
    o[r.examId] = r.replacementId;                         /* the assignment moves to the replacement */
    sessionStorage.setItem("examOwners", JSON.stringify(o));
    notify(r.requestedBy, "swap", "Swap Decision",
      r.replacement + " accepted your swap request for " + r.course + ". The assignment has been transferred.");
    notify(r.replacementId, "assign", "New Assignment",
      "You now supervise " + r.course + " on " + r.date + " (Room: " + r.room + ").");
  } else {
    var why = ($("rj" + r.id).value || "").trim();
    if(!why){ $("inErr").textContent = "Please write a reason for rejecting."; return; }
    r.status = "Rejected";
    r.decisionReason = why;
    notify(r.requestedBy, "swapno", "Swap Decision",
      r.replacement + " rejected your swap request for " + r.course + ". Reason: " + why + ". You keep the assignment.");
  }
  setList(list);
  $("inErr").textContent = "";
  toast(accept ? "Request accepted" : "Request rejected");
  renderLists();
}

function renderLists(){
  var all = getList();

  var mine = all.filter(function(r){ return r.requestedBy === currentUser; });
  if(!mine.length){
    $("myReqs").innerHTML = '<div class="note">You have no swap requests.</div>';
  } else {
    var h = '<table class="req-table"><tr><th>Exam</th><th>Replacement</th><th>Status</th><th>Note</th></tr>';
    mine.slice().reverse().forEach(function(r){
      h += '<tr><td>' + esc(r.course) + '</td><td>' + esc(r.replacement) + '</td>';
      h += '<td><span class="pill ' + r.status + '">' + r.status + '</span></td>';
      h += '<td>' + (r.status === "Rejected" ? esc(r.decisionReason) : "") + '</td></tr>';
    });
    $("myReqs").innerHTML = h + '</table>';
  }

  var inc = all.filter(function(r){ return r.replacementId === currentUser && r.status === "Pending"; });
  if(!inc.length){
    $("inReqs").innerHTML = '<div class="note">No incoming requests.</div>';
  } else {
    var h2 = "";
    inc.forEach(function(r){
      h2 += '<div class="in-card"><h4>' + esc(r.course) + ' – ' + esc(r.date) + ' (' + esc(r.room) + ')</h4>';
      h2 += '<p>From: <b>' + esc(r.requestedBy) + '</b><br>Reason: ' + esc(r.reason) + '</p>';
      h2 += '<div class="in-row"><input id="rj' + r.id + '" placeholder="Reason (required to reject)">';
      h2 += '<button class="btn-ok" onclick="decide(\'' + r.id + '\', true)">Accept</button>';
      h2 += '<button class="btn-no" onclick="decide(\'' + r.id + '\', false)">Reject</button></div></div>';
    });
    $("inReqs").innerHTML = h2;
  }
}

function cancelSwap(){
  window.location.href = "invigilator.my-assignments.html";
}

fillForm();
renderLists();
document.querySelectorAll(".nav").forEach(function(n){
  if(n.textContent.indexOf("Notifications") > -1){
    n.onclick = function(){ window.location.href = "invigilator.notifications.html"; };
  }
});