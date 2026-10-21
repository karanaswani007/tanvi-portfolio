const defaultContent = {
  name: "Tanvi Khandre",
  greeting: "Hi There,",
  headline: "Electronics & Telecommunication Engineer",
  subheadlines: ["Data Analyst | Software Developer | AI Enthusiast"],
  heroImage: "assets/profile.jpg",
  aboutImage: "assets/profile2.jpg",
  aboutParagraphs: [
    "Electronics & Telecommunication Engineering graduate passionate about Data Analytics, Machine Learning and IoT. Skilled in Python, SQL, Power BI, Tableau and building data-driven solutions. I enjoy transforming complex data into actionable insights and creating intelligent systems that solve real-world problems."
  ],
  email: "tanvikhandre@gmail.com",
  phone: "+91 9307601288",
  location: "Hyderabad, Telangana, India - 500016",
  resumeUrl: "https://drive.google.com/file/d/1qg-9q5HP9w-IyvScPwUyCTeroXrEUJUY/view?usp=sharing",
  linkedinUrl: "https://www.linkedin.com/in/tanvikhandre007/",
  githubUrl: "https://github.com/tanvikhandre007",
  twitterUrl: "",
  skills: [
    { name: "HTML", icon: "fab fa-html5" },
    { name: "CSS", icon: "fab fa-css3-alt" },
    { name: "JavaScript", icon: "fab fa-js-square" },
    { name: "C", icon: "fas fa-code" },
    { name: "Python", icon: "fab fa-python" },
    { name: "Excel", icon: "fas fa-file-excel" },
    { name: "SQL", icon: "fas fa-database" },
    { name: "Power BI", icon: "fas fa-chart-bar" },
    { name: "Tableau", icon: "fas fa-chart-line" },
    { name: "Pandas", icon: "fas fa-file-csv" },
    { name: "NumPy", icon: "fas fa-file-csv" },
    { name: "Matplotlib", icon: "fas fa-chart-bar" },
    { name: "Seaborn", icon: "fas fa-chart-line" },
    { name: "AWS", icon: "fab fa-aws" },
    { name: "GitHub", icon: "fab fa-github" },
    { name: "VS Code", icon: "fab fa-microsoft" },
    { name: "Streamlit", icon: "fas fa-stream" },
    { name: "Jupyter Notebook", icon: "fas fa-book" },
    { name: "DSA", icon: "fas fa-brain" },
    { name: "OOP", icon: "fas fa-layer-group" },
    { name: "DBMS", icon: "fas fa-database" },
    { name: "Statistics", icon: "fas fa-chart-line" },
    { name: "MS Office", icon: "fab fa-windows" },
    { name: "ChatGPT", icon: "fas fa-robot" },
    { name: "Meta", icon: "fab fa-meta" }
  ],
  education: [
    {
      degree: "Bachelor of Technology in Electronics & Telecommunication",
      school: "Government College of Engineering Chandrapur | GCOEC",
      period: "2022 - 2026 | Completed",
      details: ["GPA: 7.25/10", "Relevant Coursework: Digital Electronics, Embedded Systems, Artificial Intelligence, Internet of Things, Computer Network"]
    },
    {
      degree: "HSC Science | PCMB: 74.67%",
      school: "Z. P. High School",
      period: "2020 - 2022 | Completed",
      details: ["Relevant Coursework: Physics, Chemistry, Mathematics, Biology"]
    }
  ],
  projects: [
    {
      title: "Stock Price Prediction Using Machine Learning | Major Project",
      description: "Developed an AI-based system to predict next-day stock prices and 7-day trend direction using machine learning and deep learning models on historical financial data. Implemented data preprocessing, technical indicator integration, model comparison and deployed the solution as a Streamlit web application for real-time forecasting.",
      image: "assets/tanvimajorproject.png",
      category: "ai",
      tech: ["Python", "Machine Learning", "TensorFlow"],
      github: "",
      demo: ""
    },
    {
      title: "High Pass Filter using Op-Amp | Mini Project",
      description: "Designed and implemented a high-pass filter using operational amplifiers. The design was simulated using LTspice and built and tested on a breadboard.",
      image: "assets/hpftanvi.png",
      category: "hardware",
      tech: ["Op-Amp IC741", "Core Electronics", "Breadboard Prototyping"],
      github: "",
      demo: ""
    },
    {
      title: "Library Management System",
      description: "A Java library management system for managing books, members and transactions, with book search, member registration and overdue book tracking.",
      image: "assets/librarymanagementtanvi.png",
      category: "web",
      tech: ["Java", "SQL", "Database"],
      github: "",
      demo: ""
    }
  ],
  experience: [
    {
      title: "Machine Learning & AI",
      company: "Self Learning",
      duration: "Jan 2026 - Present",
      details: [
        "Gained hands-on experience in stock price prediction using machine learning and time-series analysis techniques.",
        "Worked with real-world financial datasets, performing data preprocessing, normalization and feature engineering.",
        "Implemented and experimented with models such as Linear Regression and LSTM to improve prediction accuracy.",
        "Evaluated model performance using metrics like RMSE and MAE and visualized results for better insights."
      ]
    },
    {
      title: "Mechatronics & Internet of Things | Internship",
      company: "Tata Technologies",
      duration: "Jan 2025 - Apr 2025",
      details: [
        "Designed and implemented IoT-based systems like Soil Moisture Detection and Radar Monitoring.",
        "Worked with ESP32, NodeMCU and various sensors; data handled via Firebase and custom dashboards.",
        "Participated in satellite communication system simulations using embedded tools.",
        "Integrated sensor data with cloud systems for real-time analytics and visualization."
      ]
    }
  ],
  certifications: [
    {
      title: "Mechatronics And IoT",
      description: "3 Months Internship On Mechatronics And Internet Of Things.",
      provider: "CIIT | Tata Technologies",
      issued: "April 2025",
      credential: "CIIT-06-2025-1244",
      icon: "fas fa-cog",
      certificateUrl: "",
      proofUrl: ""
    },
    {
      title: "Solutions Architecture Job Simulation",
      description: "Designing A Simple, Scalable, Hosting Architecture.",
      provider: "AWS | Forage",
      issued: "September 2024",
      credential: "DkT6c/mCaeP8h9oC",
      icon: "fas fa-laptop",
      certificateUrl: "",
      proofUrl: ""
    },
    {
      title: "BAJAJ MANUFACTURING SYSTEMS",
      description: "A CSR Initiative Of Bajaj Auto Ltd.",
      provider: "Bajaj Auto Ltd.",
      issued: "September 2025",
      credential: "221656-9-2025-09-16",
      icon: "fas fa-industry",
      certificateUrl: "",
      proofUrl: ""
    },
    {
      title: "Cybersecurity Analyst Job Simulation",
      description: "Identity And Access Management (IAM) Fundamentals.",
      provider: "Tata | Forage",
      issued: "November 2025",
      credential: "DkT6c/mCaeP8h9oC",
      icon: "fas fa-shield-alt",
      certificateUrl: "",
      proofUrl: ""
    }
  ]
};

export default defaultContent;
