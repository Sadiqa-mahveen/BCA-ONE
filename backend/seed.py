"""Idempotent seed data for BCA CHAMPS — run once: `cd /app/backend && python seed.py`.

Never drops anything: a collection is only filled when it is empty, so re-running
is always safe and indexes are never discarded.
"""

import asyncio
import uuid
from datetime import datetime, timedelta, timezone

from lib.db import db, ensure_indexes


def uid() -> str:
    return str(uuid.uuid4())


def later(**kw) -> datetime:
    return datetime.now(timezone.utc) + timedelta(**kw)


def ago(**kw) -> datetime:
    return datetime.now(timezone.utc) - timedelta(**kw)


# =====================================================================
# Syllabus — complete 6-semester BCA curriculum
# =====================================================================

def S(code: str, name: str, credits: int, units: list, books: list) -> dict:
    return {
        "code": code,
        "name": name,
        "credits": credits,
        "units": [{"title": t, "topics": ts} for t, ts in units],
        "books": books,
    }


SYLLABUS = [
    {
        "semester": 1,
        "subjects": [
            S("BCA-101", "Discrete Mathematics", 4, [
                ("Sets, Relations & Functions", ["Set theory basics", "Cartesian products and relations", "Equivalence relations and partitions", "Functions and pigeonhole principle"]),
                ("Mathematical Logic", ["Propositional logic and truth tables", "Predicates and quantifiers", "Rules of inference", "Proof by induction and contradiction"]),
                ("Combinatorics & Recurrences", ["Permutations and combinations", "Inclusion-exclusion principle", "Solving linear recurrences", "Generating functions"]),
                ("Graphs & Boolean Algebra", ["Graph terminology and representations", "Euler and Hamiltonian paths", "Trees and spanning trees", "Boolean algebra and minimization"]),
            ], ["Discrete Mathematics and its Applications — Kenneth Rosen", "Graph Theory — Narsingh Deo"]),
            S("BCA-102", "Computer Fundamentals & Office Automation", 3, [
                ("Computer System Basics", ["Generations of computers", "Von Neumann architecture", "Memory hierarchy", "Number systems and codes"]),
                ("Hardware & Storage", ["Input and output devices", "Primary vs secondary storage", "Disk and RAID basics"]),
                ("System & Application Software", ["OS functions and types", "Compilers vs interpreters", "Utility software"]),
                ("Office Automation", ["Word processing and mail merge", "Spreadsheets, formulas, charts", "Presentations and macros"]),
            ], ["Computer Fundamentals — Pradeep Sinha", "Fundamentals of Computers — Rajaraman"]),
            S("BCA-103", "Programming in C", 5, [
                ("Problem Solving & Algorithms", ["Flowcharts and pseudocode", "Algorithm design basics", "Stepwise refinement"]),
                ("C Fundamentals", ["Data types and operators", "Control flow statements", "Console input/output"]),
                ("Functions, Arrays & Strings", ["Functions and recursion", "One and multi-dimensional arrays", "String handling with library functions"]),
                ("Pointers, Structures & Files", ["Pointer arithmetic", "Dynamic memory: malloc/free", "Structures and unions", "Sequential and random file access"]),
            ], ["The C Programming Language — Kernighan & Ritchie", "Let Us C — Yashavant Kanetkar"]),
            S("BCA-104", "PC Software & Multimedia", 3, [
                ("Multimedia Fundamentals", ["Text, image, audio, video", "Color models and file formats"]),
                ("Image & Audio Editing", ["Layers and masks basics", "Compression techniques"]),
                ("Multimedia Authoring", ["Storyboards and navigation design", "Delivery platforms"]),
            ], ["Multimedia: Making It Work — Tay Vaughan"]),
            S("BCA-105", "Technical Communication", 2, [
                ("Written Communication", ["Technical reports and proposals", "Business letters and email etiquette"]),
                ("Oral Communication", ["Presentations and demos", "Group discussions and interviews"]),
                ("Documentation Skills", ["User manuals", "README and API doc basics"]),
            ], ["Effective Technical Communication — M. Ashraf Rizvi"]),
            S("BCA-106", "Environmental Studies", 2, [
                ("Ecosystems & Biodiversity", ["Ecosystem structure and function", "Biodiversity and its conservation"]),
                ("Environmental Issues", ["Pollution and waste management", "Climate change and sustainability"]),
                ("Green Computing", ["Energy-efficient computing", "E-waste management"]),
            ], ["Environmental Studies — Erach Bharucha"]),
        ],
    },
    {
        "semester": 2,
        "subjects": [
            S("BCA-201", "Statistics & Numerical Methods", 4, [
                ("Descriptive Statistics", ["Mean, median, mode", "Variance and standard deviation", "Correlation and regression"]),
                ("Probability", ["Conditional probability and Bayes theorem", "Random variables", "Common distributions"]),
                ("Numerical Methods", ["Root finding: bisection, Newton-Raphson", "Numerical integration", "Curve fitting"]),
            ], ["Probability and Statistics — Miller & Freund"]),
            S("BCA-202", "Data Structures", 5, [
                ("Arrays & Records", ["Address calculation", "Sparse matrices", "Row/column major storage"]),
                ("Stacks & Queues", ["Stack applications: expression evaluation", "Recursion internals", "Circular and priority queues"]),
                ("Linked Lists", ["Singly, doubly, circular lists", "Polynomial arithmetic", "Comparison with arrays"]),
                ("Trees & Graphs", ["Binary trees and traversals", "Binary search trees", "AVL introduction", "BFS and DFS"]),
                ("Searching, Sorting & Hashing", ["Binary search", "Quick, merge and heap sort", "Hash functions and collision handling"]),
            ], ["Data Structures (Schaum) — Seymour Lipschutz", "Fundamentals of Data Structures — Horowitz & Sahni"]),
            S("BCA-203", "Object-Oriented Programming with C++", 4, [
                ("From C to C++", ["References vs pointers", "Namespaces, new/delete", "Function overloading"]),
                ("Classes & Objects", ["Encapsulation, constructors, destructors", "Static members", "friend functions"]),
                ("Inheritance & Polymorphism", ["Types of inheritance", "Virtual functions and vtables", "Abstract classes"]),
                ("Operator Overloading & Templates", ["Overloading arithmetic and stream operators", "Function and class templates", "STL containers intro"]),
            ], ["The C++ Programming Language — Bjarne Stroustrup", "Object Oriented Programming with C++ — E. Balagurusamy"]),
            S("BCA-204", "Digital Logic & Computer Organization", 4, [
                ("Combinational Logic", ["Boolean laws and K-maps", "Adders, multiplexers, decoders"]),
                ("Sequential Logic", ["Flip-flops and registers", "Counters and shift registers"]),
                ("CPU Organization", ["ALU, control unit, registers", "Instruction cycles and addressing modes"]),
                ("Memory & I/O Organization", ["Cache memory and mapping", "Interrupts and DMA"]),
            ], ["Computer System Architecture — Morris Mano"]),
            S("BCA-205", "Database Management Systems", 4, [
                ("Conceptual Foundations", ["Three-schema architecture", "Data independence", "ER modeling"]),
                ("Relational Model & SQL", ["DDL, DML, DCL", "Joins, subqueries, aggregate functions", "Views"]),
                ("Normalization", ["Functional dependencies", "1NF to BCNF", "Lossless decomposition"]),
                ("Transactions", ["ACID properties", "Concurrency control basics", "Recovery concepts"]),
            ], ["Database System Concepts — Silberschatz, Korth, Sudarshan", "Fundamentals of Database Systems — Elmasri & Navathe"]),
            S("BCA-206", "Financial Accounting", 3, [
                ("Accounting Cycle", ["Journal to ledger", "Trial balance and final accounts"]),
                ("Depreciation & Provisions", ["Straight line vs WDV", "Provisions and reserves"]),
                ("Computerized Accounting", ["Tally basics", "Vouchers and reports"]),
            ], ["Financial Accounting — S.N. Maheshwari"]),
        ],
    },
    {
        "semester": 3,
        "subjects": [
            S("BCA-301", "Operating Systems", 4, [
                ("Processes & Threads", ["Process states and PCB", "System calls", "Threads vs processes"]),
                ("CPU Scheduling", ["FCFS, SJF, Round Robin", "Priority scheduling", "Scheduling criteria"]),
                ("Synchronization & Deadlock", ["Race conditions", "Semaphores and mutexes", "Banker's algorithm"]),
                ("Memory & File Systems", ["Paging and segmentation", "Virtual memory and page replacement", "File allocation methods"]),
            ], ["Operating System Concepts — Silberschatz (Dinosaur Book)", "Modern Operating Systems — Tanenbaum"]),
            S("BCA-302", "Java Programming", 5, [
                ("Java Fundamentals", ["JVM, JDK, JRE", "Classes, objects, constructors", "Strings and arrays"]),
                ("OOP in Java", ["Inheritance and access modifiers", "Interfaces and abstract classes", "Polymorphism"]),
                ("Collections & Generics", ["List, Set, Map", "Iterators and comparators", "Generic classes and methods"]),
                ("Exceptions, Files & Threads", ["try-catch-finally", "Byte and character streams", "Thread lifecycle and synchronization"]),
            ], ["Effective Java — Joshua Bloch", "Core Java Volume I — Cay Horstmann"]),
            S("BCA-303", "Computer Networks", 4, [
                ("Network Fundamentals", ["OSI and TCP/IP models", "Topologies and transmission media", "Switching techniques"]),
                ("Data Link & Network Layer", ["Framing and error control", "IP addressing and subnetting", "Routing algorithms"]),
                ("Transport & Application Layer", ["TCP vs UDP", "Flow and congestion control", "DNS, HTTP, SMTP, FTP"]),
                ("Network Security Intro", ["Firewalls", "Basic cryptography concepts"]),
            ], ["Computer Networks — Tanenbaum & Wetherall", "Data Communications and Networking — Forouzan"]),
            S("BCA-304", "Python Programming", 4, [
                ("Python Basics", ["Interpreted execution and REPL", "Lists, tuples, dicts, sets", "Comprehensions"]),
                ("Functions & Modules", ["Default and keyword arguments", "Lambda functions", "Standard library tour"]),
                ("OOP & Files", ["Classes and dunder methods", "File handling and contexts", "Exception handling"]),
                ("Practical Python", ["requests and JSON APIs", "Regular expressions", "Simple automation scripts"]),
            ], ["Python Crash Course — Eric Matthes", "Automate the Boring Stuff — Al Sweigart"]),
            S("BCA-305", "Software Engineering", 3, [
                ("Process Models", ["Waterfall, incremental, agile", "Requirement engineering"]),
                ("Design & Modeling", ["Coupling and cohesion", "DFD and ERD", "UML class and sequence diagrams"]),
                ("Testing & Maintenance", ["Unit, integration, system testing", "Black box vs white box", "Maintenance types"]),
            ], ["Software Engineering — Ian Sommerville", "Software Engineering: A Practitioner's Approach — Pressman"]),
            S("BCA-306", "Web Technologies", 4, [
                ("HTML5 & Semantics", ["Document structure", "Forms and validation", "Semantic elements"]),
                ("CSS3 & Responsive Design", ["Box model and positioning", "Flexbox and grid", "Media queries"]),
                ("JavaScript & DOM", ["Types, functions, closures", "Events and DOM manipulation", "Fetch and JSON"]),
            ], ["HTML & CSS: Design and Build Websites — Jon Duckett", "Eloquent JavaScript — Marijn Haverbeke"]),
        ],
    },
    {
        "semester": 4,
        "subjects": [
            S("BCA-401", "Computer Graphics", 4, [
                ("Raster & Vector Basics", ["Scan conversion", "Line and circle drawing algorithms"]),
                ("2D Transformations", ["Translation, rotation, scaling", "Homogeneous coordinates", "Clipping algorithms"]),
                ("3D Concepts", ["Projections", "Visible surface detection", "Shading models"]),
            ], ["Computer Graphics — Hearn & Baker"]),
            S("BCA-402", "Advanced Databases", 4, [
                ("PL/SQL & Stored Procedures", ["Blocks, cursors, triggers", "Functions and procedures"]),
                ("Query Optimization", ["Execution plans", "Indexing strategies"]),
                ("NoSQL & Distributed DB", ["Document and key-value stores", "CAP theorem", "Replication and sharding"]),
            ], ["Database System Concepts — Silberschatz"]),
            S("BCA-403", "Data Communication & Switching", 3, [
                ("Signals & Encoding", ["Analog vs digital", "Modulation techniques", "Multiplexing"]),
                ("Error Control", ["Parity, CRC, checksum", "Retransmission protocols: stop-and-wait, sliding window"]),
                ("Switching & ISDN", ["Circuit vs packet switching", "Frame relay and ATM basics"]),
            ], ["Data Communications and Networking — Forouzan"]),
            S("BCA-404", "Object-Oriented Analysis & Design", 3, [
                ("Requirements & Use Cases", ["Use case diagrams and flows", "Domain modeling"]),
                ("UML Design Views", ["Class and sequence diagrams", "State and activity diagrams"]),
                ("Design Patterns Intro", ["Singleton, factory, observer", "SOLID principles"]),
            ], ["Applying UML and Patterns — Craig Larman"]),
            S("BCA-405", "Python for Data Science", 4, [
                ("NumPy & Pandas", ["Arrays and vectorized ops", "DataFrames and cleaning", "Group-by and pivots"]),
                ("Visualization", ["Matplotlib and seaborn basics", "Choosing the right chart"]),
                ("Applied ML Preview", ["Train/test split", "Linear regression walkthrough", "Model evaluation metrics"]),
            ], ["Python for Data Analysis — Wes McKinney"]),
            S("BCA-406", "Entrepreneurship & Startups", 2, [
                ("Foundations", ["Idea validation", "Business model canvas"]),
                ("Execution", ["MVP thinking", "Pitching and funding basics"]),
            ], ["The Lean Startup — Eric Ries"]),
        ],
    },
    {
        "semester": 5,
        "subjects": [
            S("BCA-501", "Artificial Intelligence", 4, [
                ("Search & Problem Solving", ["Uninformed search: BFS, DFS", "A* and heuristics", "Game playing: minimax"]),
                ("Knowledge Representation", ["Logic-based representation", "Rule systems", "Semantic networks"]),
                ("Machine Learning Intro", ["Supervised vs unsupervised", "Decision trees", "Neural network primer"]),
            ], ["Artificial Intelligence — Rich, Knight", "AI: A Modern Approach — Russell & Norvig"]),
            S("BCA-502", "Cloud Computing", 4, [
                ("Cloud Foundations", ["IaaS, PaaS, SaaS", "Virtualization and containers", "Deployment models"]),
                ("Cloud Storage & Compute", ["Object storage", "Auto-scaling and load balancing", "Serverless basics"]),
                ("DevOps & Cloud Native", ["CI/CD pipelines", "Docker and Kubernetes overview", "Monitoring"]),
            ], ["Cloud Computing: Concepts, Technology & Architecture — Erl"]),
            S("BCA-503", "Cyber Security & Cyber Law", 4, [
                ("Threats & Attacks", ["Malware types", "Phishing and social engineering", "OWASP top vulnerabilities"]),
                ("Defenses", ["Cryptography and TLS basics", "Authentication and MFA", "Secure coding practices"]),
                ("Cyber Law & Ethics", ["IT Act overview", "Privacy and data protection", "Digital forensics intro"]),
            ], ["Computer Security — Stallings & Brown"]),
            S("BCA-504", "Mobile Application Development", 4, [
                ("Mobile App Basics", ["Native vs hybrid vs PWA", "Activity lifecycle (Android)"]),
                ("UI & Data", ["Layouts and responsive UI", "Local storage and SQLite", "REST API integration"]),
                ("Release & Distribution", ["Signing and app stores", "Performance profiling"]),
            ], ["Android Programming: Big Nerd Ranch Guide"]),
            S("BCA-505", "Data Warehousing & Data Mining", 3, [
                ("Data Warehousing", ["Star and snowflake schemas", "ETL concepts", "OLAP operations"]),
                ("Data Mining Techniques", ["Classification and clustering", "Association rules: Apriori", "Regression and anomaly detection"]),
            ], ["Data Mining: Concepts and Techniques — Han & Kamber"]),
            S("BCA-506", "Project Management & Quality", 2, [
                ("Planning", ["WBS and estimation", "Gantt charts and burn-downs"]),
                ("Agile & Quality", ["Scrum ceremonies", "Code reviews and QA gates"]),
            ], ["Head First PMP", "Scrum: The Art of Doing Twice the Work in Half the Time — Sutherland"]),
        ],
    },
    {
        "semester": 6,
        "subjects": [
            S("BCA-601", "Machine Learning Fundamentals", 4, [
                ("ML Workflow", ["Data preprocessing", "Feature engineering", "Cross validation"]),
                ("Core Algorithms", ["Linear and logistic regression", "kNN and SVM basics", "Random forests"]),
                ("Deep Learning Primer", ["Perceptron to MLP", "Backpropagation intuition", "CNNs overview"]),
            ], ["Hands-On Machine Learning — Aurélien Géron"]),
            S("BCA-602", "Full-Stack Web Development", 5, [
                ("Frontend Frameworks", ["Components and state", "Routing and data fetching", "Forms and validation"]),
                ("Backend APIs", ["REST design", "Authentication and sessions", "Databases and ORMs"]),
                ("Deployment", ["Environment configuration", "Builds and hosting", "HTTPS and domains"]),
            ], ["Full Stack Development with React & Node.js — J")), "Learning React — Alex Banks & Eve Porcello"]),
            S("BCA-603", "Internet of Things", 3, [
                ("IoT Architecture", ["Sensors and actuators", "Edge vs cloud processing", "Protocols: MQTT, HTTP, CoAP"]),
                ("Building IoT Projects", ["Microcontroller programming", "Data pipelines and dashboards", "Security in IoT"]),
            ], ["Internet of Things — Rajkamal"]),
            S("BCA-604", "Big Data Analytics", 3, [
                ("Big Data Ecosystem", ["Hadoop and MapReduce", "Spark fundamentals", "Data lakes vs warehouses"]),
                ("Stream & Batch Analytics", ["Batch vs streaming pipelines", "Windowing and aggregations", "Case studies"]),
            ], ["Hadoop: The Definitive Guide — White"]),
            S("BCA-605", "Major Project", 8, [
                ("Project Phases", ["Proposal and SRS", "Design and implementation", "Testing and documentation", "Demo and viva"]),
                ("Professional Practice", ["Git workflow", "README and project reports", "Presentation skills"]),
            ], ["The Pragmatic Programmer — Hunt & Thomas"]),
            S("BCA-606", "Internship & Seminar", 4, [
                ("Industry Exposure", ["Internship report structure", "Workplace ethics", "Seminar presentation skills"]),
            ], []),
        ],
    },
]

# =====================================================================
# Digital Library
# =====================================================================

LIBRARY = [
    {"title": "Let Us C (17th Edition)", "kind": "ebook", "subject": "Programming in C", "semester": 1, "author": "Yashavant Kanetkar", "description": "Classic beginner-to-intermediate C book with exercises, pointers demystified and 400+ solved problems.", "pages": 480, "rating": 4.7},
    {"title": "C Cheat Sheet — Syntax & Pointers", "kind": "cheatsheet", "subject": "Programming in C", "semester": 1, "author": "BCA CHAMPS Faculty", "description": "One-page quick reference: format specifiers, operators, pointer arithmetic and common library calls.", "pages": 2, "rating": 4.9},
    {"title": "Computer Fundamentals Class Notes", "kind": "notes", "subject": "Computer Fundamentals & Office Automation", "semester": 1, "author": "Ms. R. Iyer", "description": "Full unit-wise handwritten-style notes covering architecture, storage and office automation.", "pages": 64, "rating": 4.5},
    {"title": "Discrete Math Solved Slides", "kind": "slides", "subject": "Discrete Mathematics", "semester": 1, "author": "Dept. of Mathematics", "description": "Lecture slides with worked problems on logic, relations, graphs and recurrences.", "pages": 112, "rating": 4.4},
    {"title": "Data Structures (Schaum's Outline)", "kind": "ebook", "subject": "Data Structures", "semester": 2, "author": "Seymour Lipschutz", "description": "Hundreds of solved problems on linked lists, trees, sorting and hashing.", "pages": 524, "rating": 4.6},
    {"title": "C++ OOP Unit-wise Notes", "kind": "notes", "subject": "Object-Oriented Programming with C++", "semester": 2, "author": "Dr. A. Kulkarni", "description": "Complete notes: classes, inheritance, polymorphism, operator overloading and templates with viva pointers.", "pages": 88, "rating": 4.6},
    {"title": "SQL Joins Visual Cheat Sheet", "kind": "cheatsheet", "subject": "Database Management Systems", "semester": 2, "author": "BCA CHAMPS Faculty", "description": "Every join type explained with Venn diagrams and example queries you can copy.", "pages": 3, "rating": 4.8},
    {"title": "DBMS Normalization Workbook", "kind": "notes", "subject": "Database Management Systems", "semester": 2, "author": "BCA CHAMPS Faculty", "description": "20 practice problems on functional dependencies and decomposition to 1NF–BCNF with full solutions.", "pages": 40, "rating": 4.7},
    {"title": "OS Dinosaur Book Unit Slides", "kind": "slides", "subject": "Operating Systems", "semester": 3, "author": "Prof. S. Menon", "description": "Slide deck mapped to the Silberschatz syllabus: processes, scheduling, sync, memory and files.", "pages": 140, "rating": 4.5},
    {"title": "Java Core Notes with Programs", "kind": "notes", "subject": "Java Programming", "semester": 3, "author": "Mr. V. Sharma", "description": "OOP, collections, exceptions and threads — every unit ends with exam-style programs.", "pages": 96, "rating": 4.6},
    {"title": "Networking Ports & Protocols Cheat Sheet", "kind": "cheatsheet", "subject": "Computer Networks", "semester": 3, "author": "BCA CHAMPS Faculty", "description": "Well-known ports, OSI vs TCP/IP mapping, subnetting shortcuts and ping/traceroute usage.", "pages": 4, "rating": 4.8},
    {"title": "Automate the Boring Stuff with Python", "kind": "ebook", "subject": "Python Programming", "semester": 3, "author": "Al Sweigart", "description": "Practical Python: files, regex, web scraping and automation — perfect lab companion.", "pages": 648, "rating": 4.8},
    {"title": "Web Technologies Notes (HTML/CSS/JS)", "kind": "notes", "subject": "Web Technologies", "semester": 3, "author": "Ms. N. Fernandes", "description": "Semantic HTML, flexbox/grid layouts, JS DOM and events with mini exercises per unit.", "pages": 72, "rating": 4.5},
    {"title": "Computer Graphics Algorithms Handbook", "kind": "notes", "subject": "Computer Graphics", "semester": 4, "author": "Dr. P. Rane", "description": "Scan conversion, 2D/3D transformations and clipping with derivations and Solved examples.", "pages": 58, "rating": 4.3},
    {"title": "PL/SQL Triggers & Cursors Guide", "kind": "ebook", "subject": "Advanced Databases", "semester": 4, "author": "Oracle Docs Digest", "description": "Condensed guide to cursors, stored procedures, triggers and exception blocks with runnable snippets.", "pages": 66, "rating": 4.4},
    {"title": "Pandas in 100 Lines — Cheat Sheet", "kind": "cheatsheet", "subject": "Python for Data Science", "semester": 4, "author": "BCA CHAMPS Faculty", "description": "DataFrame creation, filtering, group-by, merge and plotting — the whole workflow on one page.", "pages": 2, "rating": 4.9},
    {"title": "UML Diagrams Revision Notes", "kind": "notes", "subject": "Object-Oriented Analysis & Design", "semester": 4, "author": "Mr. D. Joseph", "description": "Use case, class, sequence and state diagrams with a worked library-management case study.", "pages": 45, "rating": 4.2},
    {"title": "AI Search Algorithms Slides", "kind": "slides", "subject": "Artificial Intelligence", "semester": 5, "author": "Prof. M. Bhatt", "description": "BFS, DFS, A* and minimax with step-by-step traces you can reproduce in exams.", "pages": 80, "rating": 4.4},
    {"title": "Cloud Computing Unit-wise Notes", "kind": "notes", "subject": "Cloud Computing", "semester": 5, "author": "Ms. T. George", "description": "Service models, virtualization, containers and DevOps pipelines mapped to the syllabus.", "pages": 70, "rating": 4.3},
    {"title": "Cyber Security Cheat Sheet", "kind": "cheatsheet", "subject": "Cyber Security & Cyber Law", "semester": 5, "author": "BCA CHAMPS Faculty", "description": "Attack taxonomy, cryptography basics, IT Act sections and secure-coding rules on one page.", "pages": 3, "rating": 4.7},
    {"title": "Machine Learning Foundations", "kind": "ebook", "subject": "Machine Learning Fundamentals", "semester": 6, "author": "Open Textbook Library", "description": "Beginner-friendly ML theory with worked examples: regression, classification, clustering.", "pages": 380, "rating": 4.6},
    {"title": "Full-Stack Interview Notes", "kind": "notes", "subject": "Full-Stack Web Development", "semester": 6, "author": "BCA CHAMPS Faculty", "description": "React + Node + Mongo interview prep notes with 60 likely questions and answers.", "pages": 84, "rating": 4.8},
    {"title": "IoT Protocol Comparison Chart", "kind": "cheatsheet", "subject": "Internet of Things", "semester": 6, "author": "BCA CHAMPS Faculty", "description": "MQTT vs HTTP vs CoAP vs BLE — range, power, payload and use cases at a glance.", "pages": 1, "rating": 4.5},
    {"title": "Big Data Analytics Slides", "kind": "slides", "subject": "Big Data Analytics", "semester": 6, "author": "Prof. K. Das", "description": "MapReduce walkthroughs, Spark RDD operations and analytics case studies.", "pages": 96, "rating": 4.2},
]

# =====================================================================
# Previous Year Question Papers
# =====================================================================

QBANK = {
    "Programming in C": [
        "Explain pointer arithmetic with a suitable C program.",
        "Write a program to reverse a string using recursion.",
        "Differentiate between malloc() and calloc() with examples.",
        "Explain call by value and call by reference with swap programs.",
        "Write a program to store student records in a file and search by roll number.",
    ],
    "Data Structures": [
        "Write an algorithm to insert a node into a singly linked list.",
        "Explain AVL rotations with an example.",
        "Compare quick sort and merge sort with time complexities.",
        "Implement a circular queue using arrays.",
        "Trace DFS on a given graph with an adjacency list.",
    ],
    "Object-Oriented Programming with C++": [
        "Explain virtual functions and vtable mechanism with a program.",
        "Write a class for complex numbers with overloaded + and << operators.",
        "Explain multiple inheritance and the diamond problem.",
        "Differentiate between new/delete and malloc/free.",
        "Write a function template that returns the largest of three values.",
    ],
    "Database Management Systems": [
        "Explain BCNF with a relation that violates it and decompose it.",
        "Write SQL to find the second-highest salary from an EMP table.",
        "Explain ACID properties with transaction examples.",
        "Draw and explain the three-schema architecture of a DBMS.",
        "Explain deadlock handling strategies in databases.",
    ],
    "Operating Systems": [
        "Solve a numerical on optimal page replacement given a reference string.",
        "Explain the Banker's algorithm with a sample allocation matrix.",
        "Compare SJF and Round Robin scheduling with average waiting time calculations.",
        "What is a semaphore? Implement producer-consumer using semaphores.",
        "Explain Belady's anomaly with an example.",
    ],
    "Java Programming": [
        "Explain method overriding vs overloading with programs.",
        "Write a program using HashMap to count word frequency in a sentence.",
        "Explain the life cycle of a thread with a diagram.",
        "Differentiate abstract classes and interfaces with use cases.",
        "Implement a custom exception and demonstrate throwing it.",
    ],
    "Computer Networks": [
        "Compute subnets and host ranges for a given CIDR block.",
        "Explain TCP congestion control phases with a diagram.",
        "Compare OSI and TCP/IP reference models layer by layer.",
        "Explain DNS resolution with a recursive and iterative query trace.",
        "Write short notes on ARP, ICMP and DHCP.",
    ],
    "Python Programming": [
        "Write a program to count vowel frequency using a dictionary.",
        "Explain list vs tuple vs set with memory and performance notes.",
        "Write a function to check whether a string is a palindrome.",
        "Explain exception handling with try/except/else/finally.",
        "Write a program to read a file and print the 5 longest lines.",
    ],
    "Web Technologies": [
        "Create a responsive two-column layout using CSS grid.",
        "Explain event delegation in JavaScript with an example.",
        "Differentiate HTTP methods GET, POST, PUT and DELETE.",
        "Write a semantic HTML form with built-in validation attributes.",
        "Explain flexbox properties: justify-content vs align-items.",
    ],
    "Discrete Mathematics": [
        "Prove De Morgan's laws using truth tables.",
        "Solve the recurrence a(n) = 2a(n-1) + 3 with a(0)=1.",
        "Explain Euler and Hamiltonian paths with graphs.",
        "Use K-map to simplify a given 4-variable Boolean function.",
        "Prove that the sum of degrees of a graph is even.",
    ],
    "Artificial Intelligence": [
        "Trace A* search on a given weighted graph.",
        "Explain minimax with alpha-beta pruning on a game tree.",
        "Differentiate supervised and unsupervised learning with examples.",
        "Write a PROLOG-style rule set for family relations.",
        "Explain decision tree induction with an information gain example.",
    ],
    "Cloud Computing": [
        "Compare IaaS, PaaS and SaaS with provider examples.",
        "Explain virtualization vs containerization.",
        "Write short notes on auto-scaling and load balancers.",
        "Explain the CAP theorem in distributed storage.",
        "Describe a CI/CD pipeline for a web application.",
    ],
}

SUBJECTS_BY_SEM = {
    1: ["Discrete Mathematics", "Programming in C", "Computer Fundamentals & Office Automation"],
    2: ["Data Structures", "Object-Oriented Programming with C++", "Database Management Systems"],
    3: ["Operating Systems", "Java Programming", "Computer Networks", "Python Programming", "Web Technologies"],
    4: ["Computer Graphics", "Advanced Databases", "Python for Data Science"],
    5: ["Artificial Intelligence", "Cloud Computing", "Cyber Security & Cyber Law"],
    6: ["Machine Learning Fundamentals", "Full-Stack Web Development"],
}

PYQ = []
_year_plan = {1: [2024, 2023, 2022], 2: [2024, 2023, 2022], 3: [2024, 2023], 4: [2024, 2022], 5: [2023], 6: [2023]}
for _sem, _subjects in SUBJECTS_BY_SEM.items():
    for _i, _sub in enumerate(_subjects):
        _year = _year_plan[_sem][_i % len(_year_plan[_sem])]
        _qs = QBANK.get(_sub, ["Explain the core concepts of the subject with examples.", "Attempt any two: (a) trace the algorithm (b) derive complexity (c) state applications."])
        PYQ.append({
            "title": f"{_sub} — End Semester Examination {_year}",
            "subject": _sub, "semester": _sem, "year": _year,
            "session": "Winter" if _i % 2 == 0 else "Summer",
            "difficulty": ["easy", "moderate", "hard"][_i % 3],
            "has_solution": _i % 2 == 0,
            "questions": _qs[:5],
            "downloads": 180 + (_i * 47) % 400,
        })

# =====================================================================
# Learning Paths
# =====================================================================

def M(mid: str, title: str, minutes: int, lessons: list) -> dict:
    return {"id": mid, "title": title, "minutes": minutes, "lessons": lessons}


PATHS = [
    {"slug": "c-programming", "title": "C Programming Foundations", "language": "C", "level": "Beginner", "color": "#0EA5E9", "hours": 22,
     "description": "Start from zero and master the language that runs the world — pointers, memory, files and real projects.",
     "modules": [
         M("c-1", "Your First Program", 60, ["Install VS Code & GCC", "Hello World, compiled", "Comments & code style", "How compilation works"]),
         M("c-2", "Variables & Control Flow", 90, ["Data types & printf", "Operators and expressions", "if / else / switch", "Loops and patterns"]),
         M("c-3", "Functions & Arrays", 100, ["Functions & prototypes", "Recursion demystified", "1D and 2D arrays", "Strings as char arrays"]),
         M("c-4", "Pointers & Memory", 120, ["What pointers really are", "Pointer arithmetic", "malloc, free & leaks", "Pointers + arrays"]),
         M("c-5", "Files & Mini Projects", 90, ["File I/O basics", "Student record project", "Bank menu project"]),
     ]},
    {"slug": "cpp-oop", "title":
