const LS_STUDENTS = "halbeeg_students";
const LS_ATT = "halbeeg_attendance";

let students = JSON.parse(localStorage.getItem(LS_STUDENTS)) || [];
let attendance = JSON.parse(localStorage.getItem(LS_ATT)) || {};

const attDateInput = document.getElementById("attDate");
const prevBtn = document.getElementById("prevDay");
const nextBtn = document.getElementById("nextDay");
const todayBtn = document.getElementById("todayBtn");

const addStudentBtn = document.getElementById("addStudentBtn");
const studentNameInput = document.getElementById("studentName");
const studentRollInput = document.getElementById("studentRoll");

const tbody = document.getElementById("studentsTbody");
const totalEl = document.getElementById("total");
const presentEl = document.getElementById("presentCount");
const absentEl = document.getElementById("absentCount");
const lateEl = document.getElementById("lateCount");

const clearAllBtn = document.getElementById("clearAll");
const clearDateBtn = document.getElementById("clearDate");
const exportCsvBtn = document.getElementById("exportCsv");

function formatDate(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
attDateInput.value = formatDate();

function saveStudents(){localStorage.setItem(LS_STUDENTS,JSON.stringify(students))}
function saveAttendance(){localStorage.setItem(LS_ATT,JSON.stringify(attendance))}
function getAttFor(date){if(!attendance[date]) attendance[date]={}; return attendance[date];}

function render(){
  const date=attDateInput.value;
  const attFor=getAttFor(date);
  tbody.innerHTML="";
  students.forEach((s,idx)=>{
    if(!attFor[s.id]) attFor[s.id]="Absent";
    const tr=document.createElement("tr");
    tr.innerHTML=`
      <td>${idx+1}</td>
      <td style="text-align:left;padding-left:12px">${s.name}</td>
      <td>${s.roll||""}</td>
      <td class="status ${attFor[s.id].toLowerCase()}">${attFor[s.id]}</td>
      <td class="actions">
        <button class="present" data-id="${s.id}">Present</button>
        <button class="absent" data-id="${s.id}">Absent</button>
        <button class="late" data-id="${s.id}">Late</button>
        <button class="delete" data-id="${s.id}">Delete</button>
      </td>`;
    tbody.appendChild(tr);
  });
  attendance[date]=attFor;
  saveAttendance();
  updateStats(date);
  attachActionListeners();
}

function attachActionListeners(){
  document.querySelectorAll(".actions .present").forEach(b=>{b.onclick=()=>setStatus(b.dataset.id,"Present")});
  document.querySelectorAll(".actions .absent").forEach(b=>{b.onclick=()=>setStatus(b.dataset.id,"Absent")});
  document.querySelectorAll(".actions .late").forEach(b=>{b.onclick=()=>setStatus(b.dataset.id,"Late")});
  document.querySelectorAll(".actions .delete").forEach(b=>{b.onclick=()=>deleteStudent(b.dataset.id)});
}

function setStatus(studentId,status){
  const date=attDateInput.value;
  const attFor=getAttFor(date);
  attFor[studentId]=status;
  attendance[date]=attFor;
  saveAttendance();
  render();
}

function addStudent(){
  const name=studentNameInput.value.trim();
  const roll=studentRollInput.value.trim();
  if(!name){alert("Write student name first"); return;}
  const id=Date.now().toString();
  students.push({id,name,roll});
  saveStudents();
  studentNameInput.value="";
  studentRollInput.value="";
  const date=attDateInput.value;
  const attFor=getAttFor(date);
  attFor[id]="Absent";
  attendance[date]=attFor;
  saveAttendance();
  render();
}

function deleteStudent(id){
  if(!confirm("Delete this student?")) return;
  students=students.filter(s=>s.id!==id);
  saveStudents();
  Object.keys(attendance).forEach(date=>{if(attendance[date][id]) delete attendance[date][id];});
  saveAttendance();
  render();
}

function updateStats(date){
  const attFor=getAttFor(date);
  const total=students.length;
  let present=0,absent=0,late=0;
  students.forEach(s=>{
    const st=attFor[s.id]||"Absent";
    if(st==="Present") present++;
    else if(st==="Late") late++;
    else absent++;
  });
  totalEl.innerText=total;
  presentEl.innerText=present;
  absentEl.innerText=absent;
  lateEl.innerText=late;
}

prevBtn.onclick=()=>{const d=new Date(attDateInput.value); d.setDate(d.getDate()-1); attDateInput.value=formatDate(d); render();}
nextBtn.onclick=()=>{const d=new Date(attDateInput.value); d.setDate(d.getDate()+1); attDateInput.value=formatDate(d); render();}
todayBtn.onclick=()=>{attDateInput.value=formatDate(); render();}
attDateInput.onchange=()=>render();

clearDateBtn.onclick=()=>{const date=attDateInput.value;if(!attendance[date]){alert("No records for this date");return;} if(!confirm(`Clear all attendance for ${date}?`)) return; delete attendance[date]; saveAttendance(); render();}
clearAllBtn.onclick=()=>{if(!confirm("Clear ALL stored data (students + attendance)?")) return; students=[]; attendance={}; saveStudents(); saveAttendance(); render();}

exportCsvBtn.onclick=()=>{
  const date=attDateInput.value;
  const attFor=getAttFor(date);
  if(students.length===0){alert("No students to export"); return;}
  let csv="Name,Roll,Status\n";
  students.forEach(s=>{const st=attFor[s.id]||"Absent"; csv+=`"${s.name.replace(/"/g,'""')}","${(s.roll||"").replace(/"/g,'""')}","${st}"\n`});
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}); const url=URL.createObjectURL(blob);
  const a=document.createElement("a"); a.href=url; a.download=`attendance_${date}.csv`; a.click(); URL.revokeObjectURL(url);
};

addStudentBtn.addEventListener("click",addStudent);
studentNameInput.addEventListener("keydown",e=>{if(e.key==="Enter") addStudent();});

render();
