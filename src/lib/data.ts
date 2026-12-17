export const SUBJECTS = [
  "Computer Science",
  "Python Programming",
  "Data Structures",
  "Artificial Intelligence",
  "Database Management",
  "Operating Systems",
  "Web Development",
  "Mathematics",
  "Computer Networks",
];

export const overview = {
  hours: 128.5,
  hoursDelta: "+12.4 h this week",
  topics: 47,
  topicsDelta: "+5 this week",
  quizzes: 23,
  quizzesDelta: "+3 this week",
  avgScore: 84,
  avgScoreDelta: "+4% vs last month",
};

export const continueLearning = [
  { id: 1, title: "Binary Trees & Traversals", subject: "Data Structures", progress: 72, lastStudied: "2 hours ago" },
  { id: 2, title: "Supervised Learning Basics", subject: "Artificial Intelligence", progress: 45, lastStudied: "Yesterday" },
  { id: 3, title: "SQL Joins & Subqueries", subject: "Database Management", progress: 88, lastStudied: "2 days ago" },
  { id: 4, title: "Process Scheduling", subject: "Operating Systems", progress: 30, lastStudied: "3 days ago" },
];

export const weeklyActivity = [
  { day: "Mon", hours: 2.5 },
  { day: "Tue", hours: 3.2 },
  { day: "Wed", hours: 1.8 },
  { day: "Thu", hours: 4.1 },
  { day: "Fri", hours: 2.9 },
  { day: "Sat", hours: 3.6 },
  { day: "Sun", hours: 1.4 },
];

export const monthlyActivity = [
  { week: "Week 1", hours: 14.2 },
  { week: "Week 2", hours: 17.8 },
  { week: "Week 3", hours: 15.1 },
  { week: "Week 4", hours: 19.5 },
];

export const recommended = [
  { title: "Python", blurb: "Functions, OOP and file handling", level: "Beginner", lessons: 24, color: "#635BFF" },
  { title: "Data Structures", blurb: "Stacks, queues, trees and graphs", level: "Intermediate", lessons: 32, color: "#8B5CF6" },
  { title: "Artificial Intelligence", blurb: "Search, learning and reasoning", level: "Intermediate", lessons: 28, color: "#0EA5E9" },
  { title: "Database Management", blurb: "Normalization, SQL and transactions", level: "Beginner", lessons: 20, color: "#16A34A" },
  { title: "Web Development", blurb: "HTML, CSS, JavaScript and React", level: "Beginner", lessons: 30, color: "#F59E0B" },
];

export const quizHistory = [
  { quiz: "Python Basics", score: 90 },
  { quiz: "Arrays", score: 78 },
  { quiz: "SQL", score: 85 },
  { quiz: "OS Basics", score: 72 },
  { quiz: "Trees", score: 88 },
  { quiz: "ML Intro", score: 92 },
  { quiz: "Normalization", score: 81 },
  { quiz: "Graphs", score: 86 },
];

export const subjectProgress = [
  { subject: "Python Programming", progress: 82, color: "#635BFF" },
  { subject: "Data Structures", progress: 68, color: "#8B5CF6" },
  { subject: "Database Management", progress: 74, color: "#16A34A" },
  { subject: "Artificial Intelligence", progress: 46, color: "#0EA5E9" },
  { subject: "Operating Systems", progress: 38, color: "#F59E0B" },
  { subject: "Web Development", progress: 59, color: "#EC4899" },
];

export const completedTopics = [
  { topic: "Python Functions", subject: "Python", date: "Dec 12" },
  { topic: "Linked Lists", subject: "Data Structures", date: "Dec 11" },
  { topic: "ER Diagrams", subject: "Database", date: "Dec 10" },
  { topic: "Linear Regression", subject: "AI", date: "Dec 8" },
  { topic: "Deadlocks", subject: "Operating Systems", date: "Dec 7" },
  { topic: "CSS Flexbox", subject: "Web Development", date: "Dec 5" },
];

export const streak = {
  current: 12,
  best: 21,
  // last 28 days, 0 = none, 1-3 = intensity
  heat: [1, 2, 3, 2, 0, 1, 2, 3, 3, 2, 1, 0, 2, 2, 3, 1, 2, 3, 2, 1, 1, 0, 2, 3, 3, 2, 3, 2],
};

export const history = [
  { id: 1, type: "Tutor", title: "Explain database normalization", subject: "Database Management", when: "Today, 10:24 AM" },
  { id: 2, type: "Quiz", title: "Binary Trees quiz - 9/10", subject: "Data Structures", when: "Today, 9:05 AM" },
  { id: 3, type: "Notes", title: "Notes: Process Scheduling", subject: "Operating Systems", when: "Yesterday, 8:40 PM" },
  { id: 4, type: "Tutor", title: "What is Machine Learning?", subject: "Artificial Intelligence", when: "Yesterday, 4:12 PM" },
  { id: 5, type: "Planner", title: "Completed: Python practice set", subject: "Python Programming", when: "Dec 13, 7:30 PM" },
  { id: 6, type: "Quiz", title: "SQL Joins quiz - 8/10", subject: "Database Management", when: "Dec 13, 11:15 AM" },
  { id: 7, type: "Tutor", title: "Teach me Data Structures", subject: "Data Structures", when: "Dec 12, 6:02 PM" },
  { id: 8, type: "Notes", title: "Notes: CSS Flexbox", subject: "Web Development", when: "Dec 11, 3:48 PM" },
];

export const chatHistorySeed = [
  { id: "c1", title: "Database normalization", when: "Today" },
  { id: "c2", title: "What is Machine Learning?", when: "Yesterday" },
  { id: "c3", title: "Teach me Data Structures", when: "Dec 12" },
  { id: "c4", title: "Python decorators", when: "Dec 10" },
];

export const suggestedPrompts = [
  "Explain Python from basics.",
  "What is Machine Learning?",
  "Teach me Data Structures.",
  "Explain database normalization.",
  "Generate notes for Operating Systems.",
];

export const notifications = [
  { id: 1, text: "You're on a 12-day streak. Keep it going!", time: "Just now" },
  { id: 2, text: "Quiz reminder: Operating Systems at 6:00 PM", time: "2 h ago" },
  { id: 3, text: "New recommended topic: Graph Algorithms", time: "Yesterday" },
];
