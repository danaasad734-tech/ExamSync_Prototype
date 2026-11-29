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

var students = [
  {id:"22B2022", name:"Ahmad Al-Salem"},
  {id:"20A2023", name:"Rana Al-Khatib"},
  {id:"21B2045", name:"Omar Al-Masri"},
  {id:"22A2077", name:"Lina Al-Hassan"},
  {id:"21A2050", name:"Yousef Al-Rashid"}
];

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
  $("incExam").innerHTML = options;

  var pre = new URLSearchParams(window.location.search).get("id");
  if(pre && exams[pre] && !exams[pre].done){ $("incExam").value = pre; }

  var stu = '<option value="">Select student</option>';
  students.forEach(function(s){
    stu += '<option value="' + s.id + '">' + s.id + ' - ' + s.name + '</option>';
  });
  $("incStu").innerHTML = stu;
}

function submitReport(){
  var examId = $("incExam").value;
  var type = $("incType").value;
  var desc = $("incDesc").value.trim();

  if(!examId){ $("incErr").textContent = "Please select an exam."; return; }
  if(!type){ $("incErr").textContent = "Please select the incident type."; return; }
  if(!desc){ $("incErr").textContent = "Description is required."; return; }
  $("incErr").textContent = "";

  var list = JSON.parse(sessionStorage.getItem("incidents") || "[]");
  list.push({
    examId: examId,
    course: exams[examId].course,
    room: exams[examId].room,
    type: type,
    student: $("incStu").value,
    description: desc,
    reportedBy: currentUser,
    time: new Date().toLocaleString()
  });
  sessionStorage.setItem("incidents", JSON.stringify(list));

  toast("Incident sent to the doctor");
  $("incType").value = "";
  $("incStu").value = "";
  $("incDesc").value = "";
}

function cancelReport(){
  window.location.href = "invigilator.my-assignments.html";
}

fillForm();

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