var currentUser = sessionStorage.getItem("invigilatorId");
if(!currentUser){
  window.location.href = "invigilator.login.html";
}

var defaults = [
  {type:"assign",   title:"New Assignment", text:"You have a new exam assignment: Operating Systems on Mon, Nov 30, 2026, 10:00 AM - 12:30 PM (Room: C-102).", ago:"10 min ago", unread:true},
  {type:"change",   title:"Exam Change",    text:"The time of Database Systems has been changed to 12:30 PM - 3:00 PM.", ago:"2 hours ago", unread:true},
  {type:"reminder", title:"Reminder",       text:"Your exam duty tomorrow: Software Engineering at 10:00 AM (Room: B-105).", ago:"1 day ago", unread:false},
  {type:"swap",     title:"Swap Decision",  text:"Your swap request for Computer Networks has been approved.", ago:"1 day ago", unread:false}
];

var KEY = "notifications_" + currentUser;               
var notifs = JSON.parse(sessionStorage.getItem(KEY) || "null") || defaults;

var fresh = JSON.parse(sessionStorage.getItem("swapNotifs_" + currentUser) || "[]");
if(fresh.length){
  notifs = fresh.concat(notifs);
  sessionStorage.removeItem("swapNotifs_" + currentUser);
  sessionStorage.setItem(KEY, JSON.stringify(notifs));
}

var icons = {assign:"📅", change:"🔁", reminder:"🕒", swap:"✅", swapreq:"📨", swapno:"❌"};

function $(id){ return document.getElementById(id); }

function esc(s){
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function save(){
  sessionStorage.setItem(KEY, JSON.stringify(notifs));
}

function logout(){
  sessionStorage.removeItem("invigilatorId");
  window.location.href = "invigilator.login.html";
}

function markRead(i){
  notifs[i].unread = false;
  save();
  render();
}

function markAll(){
  notifs.forEach(function(n){ n.unread = false; });
  save();
  render();
}

function render(){
  $("uname").textContent = currentUser;

  var unread = notifs.filter(function(n){ return n.unread; }).length;
  $("markAll").style.display = unread ? "block" : "none";

  if(notifs.length === 0){
    $("nList").innerHTML = '<div class="note">No notifications yet.</div>';
    return;
  }

  var html = "";
  notifs.forEach(function(n, i){
    html += '<div class="n-card' + (n.unread ? '' : ' read') + '" onclick="markRead(' + i + ')">';
    html += '<div class="n-ic' + (n.type === "swap" ? ' ok' : '') + '">' + (icons[n.type] || "🔔") + '</div>';
    html += '<div class="n-body">';
    html += '<div class="n-top"><h3>' + esc(n.title) + '</h3><span class="n-ago">' + esc(n.ago) + '</span><span class="dot' + (n.unread ? '' : ' off') + '"></span></div>';
    html += '<p>' + esc(n.text) + '</p>';
    html += '</div>';
    html += '</div>';
  });
  $("nList").innerHTML = html;
}

render();