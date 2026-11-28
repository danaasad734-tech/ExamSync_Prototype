var fails = 0;
var lockedUntil = 0;

function $(id){ return document.getElementById(id); }


if(sessionStorage.getItem("invigilatorId")){
  window.location.href = "invigilator.my-assignments.html";
}


function login(){
  if(Date.now() < lockedUntil){
    $("err").textContent = "Account locked. Try again later.";
    return;
  }
  var id = $("uid").value.trim();
  var pw = $("pw").value;
  if(id && pw === "1234"){
    fails = 0;
    sessionStorage.setItem("invigilatorId", id);
    window.location.href = "invigilator.my-assignments.html";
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