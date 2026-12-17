// Mock AI responses so the UI works without a backend.
// Replace `generateTutorReply` with a real API call (e.g. fetch("/api/chat")) when you add a server.

const python = `## Python from the basics

Python is a **high-level, interpreted** language known for readable syntax. It is a great first language for data science, web development and automation.

### Core building blocks

1. **Variables & types** – \`int\`, \`float\`, \`str\`, \`bool\`, \`list\`, \`dict\`
2. **Control flow** – \`if / elif / else\`, \`for\`, \`while\`
3. **Functions** – reusable blocks of logic
4. **Modules** – import code written by others

\`\`\`python
def average(numbers):
    """Return the mean of a list of numbers."""
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

marks = [78, 85, 92, 67]
print(f"Average: {average(marks):.1f}")   # Average: 80.5
\`\`\`

### Common data structures

| Structure | Ordered | Mutable | Example |
|-----------|:------:|:------:|---------|
| list      | Yes | Yes | \`[1, 2, 3]\` |
| tuple     | Yes | No  | \`(1, 2, 3)\` |
| set       | No  | Yes | \`{1, 2, 3}\` |
| dict      | Yes (3.7+) | Yes | \`{"a": 1}\` |

> **Tip:** Practise by solving one small problem a day, such as reversing a string or counting word frequency.

Would you like a short practice set or a quiz on this?`;

const ml = `## What is Machine Learning?

**Machine Learning (ML)** is a branch of AI where computers learn patterns from data instead of being explicitly programmed with rules.

### Three main types

| Type | Learns from | Example |
|------|-------------|---------|
| Supervised | Labelled data | Spam detection, house price prediction |
| Unsupervised | Unlabelled data | Customer segmentation |
| Reinforcement | Rewards and penalties | Game-playing agents |

### A simple example: Linear Regression

The model predicts an output $\\hat{y}$ from an input $x$:

$$\\hat{y} = w x + b$$

It finds $w$ and $b$ by minimising the mean squared error:

$$J(w,b) = \\frac{1}{n}\\sum_{i=1}^{n} (y_i - \\hat{y}_i)^2$$

\`\`\`python
from sklearn.linear_model import LinearRegression

X = [[1], [2], [3], [4]]
y = [2, 4, 6, 8]

model = LinearRegression().fit(X, y)
print(model.predict([[5]]))   # [10.]
\`\`\`

### Key ideas to remember
- More **quality data** usually beats a fancier algorithm.
- Always split data into **train** and **test** sets.
- Watch out for **overfitting** (memorising instead of generalising).`;

const ds = `## Data Structures: the big picture

A **data structure** is a way of organising data so operations like search, insert and delete are efficient.

### Linear structures
- **Array** – contiguous memory, O(1) index access
- **Linked list** – nodes connected by pointers, O(1) insert at head
- **Stack** – LIFO (undo, function calls)
- **Queue** – FIFO (task scheduling, BFS)

### Non-linear structures
- **Tree** – hierarchical (file systems, BST)
- **Graph** – nodes and edges (maps, networks)
- **Hash table** – key-value lookup in O(1) average

\`\`\`python
class Stack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)

    def pop(self):
        return self.items.pop() if self.items else None
\`\`\`

### Time complexity cheat sheet

| Operation | Array | Linked List | Hash Table | BST (balanced) |
|-----------|:----:|:----:|:----:|:----:|
| Access | O(1) | O(n) | – | O(log n) |
| Search | O(n) | O(n) | O(1) | O(log n) |
| Insert | O(n) | O(1) | O(1) | O(log n) |
| Delete | O(n) | O(1) | O(1) | O(log n) |

Which one would you like to explore first?`;

const norm = `## Database normalization

**Normalization** organises a database to reduce redundancy and avoid update, insert and delete anomalies.

### Normal forms

1. **1NF** – every column holds atomic (single) values; no repeating groups.
2. **2NF** – 1NF plus no *partial* dependency on part of a composite key.
3. **3NF** – 2NF plus no *transitive* dependency (non-key → non-key).
4. **BCNF** – every determinant is a candidate key.

### Example

Unnormalized table:

| student_id | name | course_id | course_name |
|-----------|------|-----------|-------------|
| 1 | Aasif | CS101 | Python |
| 1 | Aasif | CS102 | DBMS |

\`name\` depends only on \`student_id\`, and \`course_name\` only on \`course_id\`. Splitting fixes that:

\`\`\`sql
CREATE TABLE student (student_id INT PRIMARY KEY, name VARCHAR(80));
CREATE TABLE course  (course_id VARCHAR(10) PRIMARY KEY, course_name VARCHAR(80));
CREATE TABLE enrolment (
  student_id INT REFERENCES student(student_id),
  course_id  VARCHAR(10) REFERENCES course(course_id),
  PRIMARY KEY (student_id, course_id)
);
\`\`\`

> **Trade-off:** more tables mean more joins. Sometimes teams *denormalize* on purpose for read speed.`;

const os = `## Operating Systems: study notes

An **operating system** manages hardware and provides services to programs.

### Core responsibilities
- **Process management** – creation, scheduling, termination
- **Memory management** – paging, segmentation, virtual memory
- **File systems** – storage and access control
- **I/O and device management**

### CPU scheduling algorithms

| Algorithm | Preemptive | Notes |
|-----------|:---------:|-------|
| FCFS | No | Simple, can cause the convoy effect |
| SJF | Optional | Minimises average waiting time |
| Round Robin | Yes | Fair, depends on time quantum |
| Priority | Optional | Risk of starvation, fixed by aging |

Average waiting time:

$$\\text{AWT} = \\frac{\\sum_{i=1}^{n} W_i}{n}$$

### Key terms
- **Deadlock** – processes wait on each other forever (needs mutual exclusion, hold and wait, no preemption, circular wait).
- **Thrashing** – excessive paging that stalls the CPU.

Want me to turn this into formatted notes in the Notes generator?`;

export function generateTutorReply(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("python")) return python;
  if (p.includes("machine learning") || /\bml\b/.test(p)) return ml;
  if (p.includes("data structure")) return ds;
  if (p.includes("normaliz")) return norm;
  if (p.includes("operating system") || /\bos\b/.test(p)) return os;
  return `## Let's break it down

Great question. Here is a structured way to approach **"${prompt.trim().slice(0, 80)}"**:

1. **Start with the definition** – what is it, in one sentence?
2. **Find the why** – what problem does it solve?
3. **See an example** – work through a small, concrete case.
4. **Test yourself** – try a few practice questions.

If you tell me your current level (beginner, intermediate or advanced), I can give a deeper explanation with code and examples.

> This is a demo response. Connect a real model in \`src/lib/mockAI.ts\` to get live answers.`;
}

// ---------- Notes generator ----------

export interface NotesInput {
  topic: string;
  subject: string;
  difficulty: string;
  length: string;
}

export function generateNotes({ topic, subject, difficulty, length }: NotesInput): string {
  const t = topic.trim() || "Your Topic";
  const short = length === "Short";
  const long = length === "Detailed";
  const level =
    difficulty === "Beginner"
      ? "Explained in simple terms with everyday analogies."
      : difficulty === "Advanced"
        ? "Includes formal definitions, edge cases and complexity discussion."
        : "Balanced explanation with practical examples.";

  let md = `# ${t}

**Subject:** ${subject} &nbsp;·&nbsp; **Level:** ${difficulty} &nbsp;·&nbsp; **Length:** ${length}

*${level}*

## Introduction

${t} is an important concept in ${subject}. Understanding it well helps you solve problems faster and build a strong foundation for related topics.

## Key Definitions

- **${t}** – the central idea, defined as a structured way of solving a specific class of problems in ${subject}.
- **Core component** – the smallest unit that makes ${t} work.
- **Constraint** – the rules or limits under which ${t} operates.

## Example

\`\`\`python
# Illustrative example for ${t}
def demo(items):
    result = []
    for item in items:
        result.append(item * 2)
    return result

print(demo([1, 2, 3]))  # [2, 4, 6]
\`\`\`
`;

  if (!short) {
    md += `
## How It Works

1. Identify the **input** and the expected **output**.
2. Break the problem into smaller steps.
3. Apply the core rules of ${t}.
4. Verify the result with a simple test case.

## Comparison

| Aspect | Basic approach | Optimised approach |
|--------|----------------|--------------------|
| Speed | Slower | Faster |
| Memory | Low | Moderate |
| Complexity | Simple | Requires planning |
`;
  }

  if (long) {
    md += `
## Real-World Applications

- Used in academic projects and lab assignments.
- Appears frequently in technical interviews.
- Forms the base for advanced topics such as system design.

## Common Mistakes

- Skipping the definition and jumping to code.
- Ignoring edge cases (empty input, very large input).
- Memorising steps without understanding *why* they work.

## Practice Questions

1. Define ${t} in your own words.
2. Give one example where ${t} is useful.
3. What are the limitations of ${t}?
`;
  }

  md += `
## Key Points to Remember

> - Understand the **definition** before the details.
> - Practise with at least **three examples**.
> - Review these notes again after 24 hours for better retention.
`;
  return md;
}

// ---------- Quiz generator ----------

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface QuizInput {
  topic: string;
  subject: string;
  difficulty: string;
  count: number;
  type: "MCQ" | "True/False";
}

const mcqBank = (t: string, subject: string): Omit<QuizQuestion, "id">[] => [
  {
    question: `Which statement best describes ${t}?`,
    options: [`A structured approach used in ${subject}`, "A hardware component", "A type of network cable", "A file compression format"],
    answer: 0,
    explanation: `${t} is a concept within ${subject}, not a hardware or networking item.`,
  },
  {
    question: `Why is understanding ${t} important?`,
    options: ["It has no practical use", "It helps solve problems efficiently", "It only matters for exams", "It replaces all other concepts"],
    answer: 1,
    explanation: "Core concepts help you solve problems more efficiently and build on them later.",
  },
  {
    question: "What is the first step when approaching a new problem?",
    options: ["Write code immediately", "Understand the input and expected output", "Search for the final answer", "Skip the problem"],
    answer: 1,
    explanation: "Clarifying input and output prevents wasted effort and wrong assumptions.",
  },
  {
    question: "Which time complexity is generally the most efficient?",
    options: ["O(n²)", "O(n log n)", "O(log n)", "O(2ⁿ)"],
    answer: 2,
    explanation: "O(log n) grows the slowest of these options as input size increases.",
  },
  {
    question: "What does 'overfitting' or 'over-engineering' usually lead to?",
    options: ["Better generalisation", "Poor performance on new cases", "Smaller code", "Lower cost"],
    answer: 1,
    explanation: "Solutions tuned too tightly to known cases tend to fail on unseen ones.",
  },
  {
    question: "Which of these is a good way to verify your solution?",
    options: ["Test with edge cases", "Assume it works", "Only test one input", "Ignore error messages"],
    answer: 0,
    explanation: "Edge cases such as empty or very large inputs reveal hidden bugs.",
  },
  {
    question: "A stack follows which ordering principle?",
    options: ["FIFO", "LIFO", "Random", "Priority"],
    answer: 1,
    explanation: "A stack is Last-In, First-Out.",
  },
  {
    question: "Which SQL keyword removes duplicate rows from a result?",
    options: ["UNIQUE ROWS", "DISTINCT", "REMOVE", "SINGLE"],
    answer: 1,
    explanation: "SELECT DISTINCT returns only unique rows.",
  },
  {
    question: "Which is NOT an OS scheduling algorithm?",
    options: ["Round Robin", "Shortest Job First", "Binary Search", "Priority Scheduling"],
    answer: 2,
    explanation: "Binary Search is a search algorithm, not a scheduler.",
  },
  {
    question: "What does HTML stand for?",
    options: ["HyperText Markup Language", "High Tech Modern Language", "Hyperlink Text Mode Logic", "Home Tool Markup Language"],
    answer: 0,
    explanation: "HTML is HyperText Markup Language.",
  },
];

const tfBank = (t: string): Omit<QuizQuestion, "id">[] => [
  { question: `${t} can be understood better with practical examples.`, options: ["True", "False"], answer: 0, explanation: "Examples make abstract ideas concrete and easier to remember." },
  { question: "A stack follows First-In, First-Out (FIFO) order.", options: ["True", "False"], answer: 1, explanation: "A stack is LIFO. A queue is FIFO." },
  { question: "Binary search requires the data to be sorted.", options: ["True", "False"], answer: 0, explanation: "Binary search halves a sorted range each step." },
  { question: "A primary key can contain duplicate values.", options: ["True", "False"], answer: 1, explanation: "Primary keys must be unique and non-null." },
  { question: "Python is a compiled-only language.", options: ["True", "False"], answer: 1, explanation: "Python is typically interpreted (it compiles to bytecode first)." },
  { question: "Supervised learning uses labelled data.", options: ["True", "False"], answer: 0, explanation: "Labels are what make learning 'supervised'." },
  { question: "Deadlock can occur when processes wait for each other in a cycle.", options: ["True", "False"], answer: 0, explanation: "Circular wait is one of the four necessary conditions." },
  { question: "CSS is used to define the structure of a web page.", options: ["True", "False"], answer: 1, explanation: "HTML defines structure; CSS handles presentation." },
  { question: "A hash table offers O(1) average-case lookup.", options: ["True", "False"], answer: 0, explanation: "With a good hash function and few collisions." },
  { question: "Normalization always makes queries faster.", options: ["True", "False"], answer: 1, explanation: "It reduces redundancy, but may add joins that slow reads." },
];

export function generateQuiz({ topic, subject, count, type }: QuizInput): QuizQuestion[] {
  const t = topic.trim() || subject;
  const bank = type === "MCQ" ? mcqBank(t, subject) : tfBank(t);
  const out: QuizQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const base = bank[i % bank.length];
    out.push({ ...base, id: i + 1 });
  }
  return out;
}
