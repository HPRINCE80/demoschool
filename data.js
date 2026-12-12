// =========================================================
// Vidya Niketan Inter College — Demo ERP Data (Class XI & XII)
// =========================================================

const COLLEGE_INFO = {
  name: "Vidya Niketan Inter College",
  shortName: "VNIC",
  board: "Affiliated to State Intermediate Education Board",
  session: "2026–27",
  address: "Civil Lines, Main Road",
  phone: "+91 98765 01234",
  email: "office@vidyaniketanic.edu.in"
};

const INITIAL_STUDENTS = [
  { id: "VN-101", name: "Aarav Sharma", className: "Class 12", stream: "Science (PCM)", roll: 1, parent: "Rajesh Sharma", phone: "9811001122", attendance: "Present", totalFee: 18000, paidFee: 18000, lastPaid: "2026-12-05" },
  { id: "VN-102", name: "Ananya Verma", className: "Class 12", stream: "Science (PCB)", roll: 2, parent: "Suresh Verma", phone: "9811002233", attendance: "Present", totalFee: 18000, paidFee: 12000, lastPaid: "2026-11-10" },
  { id: "VN-103", name: "Rohan Yadav", className: "Class 12", stream: "Commerce", roll: 3, parent: "Mahesh Yadav", phone: "9811003344", attendance: "Absent", totalFee: 15000, paidFee: 9000, lastPaid: "2026-10-18" },
  { id: "VN-104", name: "Priya Singh", className: "Class 11", stream: "Science (PCM)", roll: 4, parent: "Vikram Singh", phone: "9811004455", attendance: "Present", totalFee: 16500, paidFee: 16500, lastPaid: "2026-12-02" },
  { id: "VN-105", name: "Kabir Khan", className: "Class 11", stream: "Arts / Humanities", roll: 5, parent: "Imran Khan", phone: "9811005566", attendance: "Leave", totalFee: 13000, paidFee: 6500, lastPaid: "2026-09-25" },
  { id: "VN-106", name: "Sneha Gupta", className: "Class 11", stream: "Commerce", roll: 6, parent: "Anil Gupta", phone: "9811006677", attendance: "Present", totalFee: 15000, paidFee: 15000, lastPaid: "2026-12-08" },
  { id: "VN-107", name: "Aditya Mishra", className: "Class 12", stream: "Science (PCM)", roll: 7, parent: "Ramesh Mishra", phone: "9811007788", attendance: "Present", totalFee: 18000, paidFee: 10000, lastPaid: "2026-11-01" },
  { id: "VN-108", name: "Neha Tiwari", className: "Class 11", stream: "Science (PCB)", roll: 8, parent: "Sanjay Tiwari", phone: "9811008899", attendance: "Present", totalFee: 16500, paidFee: 11500, lastPaid: "2026-11-15" }
];

const INITIAL_TEACHERS = [
  { id: "TCH-01", name: "Dr. Meenakshi Joshi", subject: "Physics", qualification: "Ph.D., M.Sc.", classes: "11 & 12 (Sci)", phone: "9899001101", status: "Active", salary: 48000, attendance: "Present" },
  { id: "TCH-02", name: "Mr. Alok Srivastava", subject: "Mathematics", qualification: "M.Sc., B.Ed.", classes: "11 & 12 (PCM)", phone: "9899001102", status: "Active", salary: 44000, attendance: "Present" },
  { id: "TCH-03", name: "Mrs. Kavita Nair", subject: "Accountancy", qualification: "M.Com., B.Ed.", classes: "11 & 12 (Com)", phone: "9899001103", status: "Active", salary: 40000, attendance: "Present" },
  { id: "TCH-04", name: "Mr. Deepak Pandey", subject: "Chemistry", qualification: "M.Sc., B.Ed.", classes: "11 & 12 (Sci)", phone: "9899001104", status: "On Leave", salary: 42000, attendance: "Leave" },
  { id: "TCH-05", name: "Ms. Ritu Malhotra", subject: "English", qualification: "M.A., B.Ed.", classes: "All Streams", phone: "9899001105", status: "Active", salary: 38000, attendance: "Present" },
  { id: "TCH-06", name: "Mr. Manoj Dubey", subject: "History & Civics", qualification: "M.A., NET", classes: "11 & 12 (Arts)", phone: "9899001106", status: "Active", salary: 39000, attendance: "Absent" }
];

const INITIAL_ADMISSIONS = [
  { appId: "ADM-2026-401", name: "Ritika Saxena", className: "Class 11", stream: "Science (PCM)", prevMarks: "91%", phone: "9711223344", status: "Approved", date: "2026-12-10" },
  { appId: "ADM-2026-402", name: "Harsh Patel", className: "Class 11", stream: "Commerce", prevMarks: "84%", phone: "9711556677", status: "Pending", date: "2026-12-11" },
  { appId: "ADM-2026-403", name: "Zoya Ansari", className: "Class 12", stream: "Science (PCB)", prevMarks: "88%", phone: "9711889900", status: "Pending", date: "2026-12-12" }
];

const INITIAL_NOTICES = [
  {
    id: "NTC-1",
    type: "Fee",
    title: "Q3 Tuition Fee Submission Last Date",
    date: "2026-12-12",
    deadline: "2026-12-20",
    audience: "All Students & Parents",
    body: "All Class 11 & 12 students are requested to clear pending Quarter 3 tuition fees before 20 December 2026 to avoid late fine of ₹100."
  },
  {
    id: "NTC-2",
    type: "Holiday",
    title: "Winter Vacation Holiday Notice",
    date: "2026-12-11",
    deadline: "2026-12-25",
    audience: "All Staff & Students",
    body: "The college will remain closed for Winter Break from 25 December 2026 to 01 January 2027. Regular classes resume on 02 January 2027."
  },
  {
    id: "NTC-3",
    type: "Exam",
    title: "Pre-Board Practical Exam Schedule",
    date: "2026-12-09",
    deadline: "2026-12-18",
    audience: "Class 12 (Science)",
    body: "Physics, Chemistry, and Biology practical exams for Class 12 will be conducted in Lab A & B starting 18 December at 9:30 AM."
  },
  {
    id: "NTC-4",
    type: "Admission",
    title: "Class 11 Mid-Term Transfer Admissions Open",
    date: "2026-12-07",
    deadline: "2026-12-30",
    audience: "New Applicants",
    body: "Limited seats open in Class 11 Science & Commerce streams for session 2026–27. Apply online via the Admission Portal."
  }
];

const INITIAL_RECEIPTS = [
  { receiptNo: "RCP-8901", studentId: "VN-101", studentName: "Aarav Sharma", className: "Class 12 • Science (PCM)", amount: 6000, mode: "UPI / Online", date: "2026-12-05" },
  { receiptNo: "RCP-8902", studentId: "VN-106", studentName: "Sneha Gupta", className: "Class 11 • Commerce", amount: 5000, mode: "Cash (Office)", date: "2026-12-08" }
];
