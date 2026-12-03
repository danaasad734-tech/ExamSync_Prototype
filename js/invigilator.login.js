var fails = 0;
var lockedUntil = 0;

function $(id){ return document.getElementById(id); }


if(sessionStorage.getItem("invigilatorId")){
  window.location.href = "invigilator.my-assignments.html";
}


function login() {
  var id = $("uid").value.trim() || "INV-001";
  sessionStorage.setItem("invigilatorId", id);
  window.location.href = "invigilator.my-assignments.html";
}