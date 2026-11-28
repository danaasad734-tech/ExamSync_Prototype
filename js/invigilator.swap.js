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

var invigilators = ["Ahmad Khalil", "Mona Saleh", "Omar Nasser", "Hala Yousef"];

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
  invigilators.forEach(function(n){
    rep += '<option>' + n + '</option>';
  });
  $("swRep").innerHTML = rep;
}

function submitSwap(){
  var examId = $("swExam").value;
  var reason = $("swReason").value.trim();

  if(!examId){ $("swErr").textContent = "Please select an exam."; return; }
  if(!reason){ $("swErr").textContent = "Reason is required."; return; }

  var list = JSON.parse(sessionStorage.getItem("swapRequests") || "[]");

  var dup = list.some(function(r){ return r.examId === examId && r.status === "Pending"; });
  if(dup){
    $("swErr").textContent = "You already have a pending swap request for this exam.";
    return;
  }
  $("swErr").textContent = "";

  list.push({
    examId: examId,
    course: exams[examId].course,
    room: exams[examId].room,
    reason: reason,
    replacement: $("swRep").value,
    requestedBy: currentUser,
    status: "Pending",
    time: new Date().toLocaleString()
  });
  sessionStorage.setItem("swapRequests", JSON.stringify(list));

  toast("Swap request submitted");
  $("swReason").value = "";
  $("swRep").value = "";
}

function cancelSwap(){
  window.location.href = "invigilator.my-assignments.html";
}

fillForm();
document.querySelectorAll(".nav").forEach(function(n){
  if(n.textContent.indexOf("Notifications") > -1){
    n.onclick = function(){ window.location.href = "invigilator.notifications.html"; };
  }
});