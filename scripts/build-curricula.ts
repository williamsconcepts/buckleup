import fs from "fs";
import path from "path";
import {
  CourseBulkImportSchema,
  type CourseBulkImportPayload,
} from "../src/services/bulk-import.service";

interface HardCourseSpec {
  slug: string;
  categorySlug: string;
  title: string;
  subtitle: string;
  overview: string;
  beginnerPriceKobo: number;
  intermediatePriceKobo: number;
  toolsRequired: string[];
  targetOutcomes: string[];
  weeklyTopics: Array<{
    title: string;
    topics: string[];
    practice: string;
    assignment: string;
    readingTitle: string;
    readingUrl: string;
  }>;
  capstoneTitle: string;
  capstoneBrief: string;
}

const HARD_COURSE_SPECS: HardCourseSpec[] = [
  {
    slug: "html-css",
    categorySlug: "web-development",
    title: "HTML & CSS",
    subtitle: "Build clean, responsive, accessible web pages from scratch.",
    overview:
      "Take your first step into web development with zero prior coding experience. Over 12 structured weeks you will master semantic HTML5, modern CSS layout (Flexbox and Grid), responsive mobile-first design, accessibility, and deployment.",
    beginnerPriceKobo: 3000000,
    intermediatePriceKobo: 4000000,
    toolsRequired: [
      "GitHub Codespaces (Free Browser IDE)",
      "CodePen",
      "Chrome DevTools",
      "GitHub Pages",
    ],
    targetOutcomes: [
      "Author semantic, accessible HTML5 documents for any business or personal site.",
      "Style responsive mobile-first layouts using CSS Flexbox, Grid, and custom properties.",
      "Audit pages for WCAG AA color contrast, keyboard navigation, and fast mobile loading.",
      "Deploy a multi-page portfolio and local business website live on GitHub Pages.",
    ],
    capstoneTitle: "Multi-Page Responsive Local Business & Portfolio Website",
    capstoneBrief:
      "Design, code, and deploy a 4-page responsive website (Home, Services, Pricing, Contact) for a Nigerian SME using semantic HTML5, CSS Grid/Flexbox, WCAG AA contrast, and GitHub Pages.",
    weeklyTopics: [
      {
        title: "How the Web Works & Semantic HTML5",
        topics: [
          "HTTP & browsers",
          "HTML document structure",
          "Headings, lists & links",
          "Semantic landmarks",
        ],
        practice: "Create a structured personal bio page in CodePen.",
        assignment:
          "Build a semantic 1-page community profile with header, main, section, and footer.",
        readingTitle: "MDN HTML Basics",
        readingUrl:
          "https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/HTML_basics",
      },
      {
        title: "Forms, Tables & Media Elements",
        topics: [
          "Accessible forms & labels",
          "Input types & validation",
          "Data tables",
          "Responsive images & alt text",
        ],
        practice: "Build a course registration form with native HTML5 validation.",
        assignment: "Create an accessible event registration & schedule page.",
        readingTitle: "MDN Web Forms",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Learn/Forms",
      },
      {
        title: "CSS Selectors, Cascade & Typography",
        topics: [
          "Selectors & specificity",
          "Colors & WCAG contrast",
          "Google Fonts & type scale",
          "CSS custom properties",
        ],
        practice: "Style a blog article with a clean 1.5 line-height reading layout.",
        assignment: "Apply a cohesive brand palette and typography scale to your bio page.",
        readingTitle: "MDN CSS First Steps",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Learn/CSS/First_steps",
      },
      {
        title: "The CSS Box Model & Spacing Systems",
        topics: [
          "Content, padding, border, margin",
          "box-sizing: border-box",
          "Display modes",
          "4/8px spacing grids",
        ],
        practice: "Build three structured pricing cards with consistent spacing.",
        assignment: "Create a clean product pricing comparison layout.",
        readingTitle: "MDN Box Model",
        readingUrl:
          "https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/The_box_model",
      },
      {
        title: "Flexbox Layouts for Navigation & Cards",
        topics: ["Main vs cross axis", "flex-wrap & gap", "Responsive navbars", "Card alignment"],
        practice: "Build a responsive navigation bar and 3-column feature strip.",
        assignment: "Recreate a responsive landing header and course card row.",
        readingTitle: "MDN Flexbox Guide",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Flexbox",
      },
      {
        title: "Beginner Milestone: Single-Page Responsive Site",
        topics: [
          "Media queries",
          "Mobile-first breakpoints",
          "DevTools mobile emulation",
          "Beginner review",
        ],
        practice: "Test your layout at 360px, 768px, and 1280px viewports.",
        assignment: "Submit your deployed mobile-first 1-page portfolio (Beginner Milestone).",
        readingTitle: "MDN Responsive Design",
        readingUrl:
          "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design",
      },
      {
        title: "CSS Grid for Two-Dimensional Page Layouts",
        topics: [
          "grid-template-columns & fr",
          "minmax() & auto-fit",
          "Grid areas",
          "Combining Grid & Flexbox",
        ],
        practice: "Build a responsive dashboard shell using CSS Grid.",
        assignment: "Construct an editorial magazine and course catalog grid.",
        readingTitle: "MDN CSS Grid",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Grids",
      },
      {
        title: "Design Tokens, Theming & Maintainable CSS",
        topics: [
          "CSS variables architecture",
          "Component naming conventions",
          "Light/dark surfaces",
          "Avoiding specificity wars",
        ],
        practice: "Refactor a stylesheet to use semantic design tokens.",
        assignment: "Build a reusable mini component library sheet (buttons, alerts, tables).",
        readingTitle: "MDN CSS Custom Properties",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties",
      },
      {
        title: "Transitions, Micro-Interactions & Reduced Motion",
        topics: [
          "CSS transitions",
          "Focus-visible states",
          "Hover/active states",
          "prefers-reduced-motion",
        ],
        practice: "Add subtle accessible hover and focus states to interactive cards.",
        assignment: "Enhance your component library with accessible motion and focus states.",
        readingTitle: "MDN CSS Transitions",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions",
      },
      {
        title: "Web Accessibility (WCAG AA) Deep Dive",
        topics: [
          "Screen reader landmarks",
          "Keyboard tab order",
          "Color contrast ratios",
          "ARIA essentials",
        ],
        practice: "Audit a sample page using Lighthouse Accessibility.",
        assignment: "Remediate 10 accessibility defects in a provided starter template.",
        readingTitle: "web.dev Learn Accessibility",
        readingUrl: "https://web.dev/learn/accessibility",
      },
      {
        title: "Performance Optimization for Slow Mobile Networks",
        topics: [
          "WebP/AVIF image sizing",
          "Lazy loading",
          "Critical CSS",
          "Core Web Vitals (LCP/CLS)",
        ],
        practice: "Compress and optimize assets to keep page weight under 300 KB.",
        assignment: "Produce a before/after Lighthouse performance optimization report.",
        readingTitle: "web.dev Performance",
        readingUrl: "https://web.dev/learn/performance",
      },
      {
        title: "Capstone Project: Launch Your Live Multi-Page Site",
        topics: [
          "Git & GitHub Pages deploy",
          "Cross-browser QA",
          "Capstone rubric review",
          "Portfolio presentation",
        ],
        practice: "Deploy your staging build to GitHub Pages and test on a phone.",
        assignment: "Submit your final 4-page live website + Lighthouse score screenshots.",
        readingTitle: "GitHub Pages Docs",
        readingUrl: "https://docs.github.com/en/pages",
      },
    ],
  },
  {
    slug: "javascript",
    categorySlug: "web-development",
    title: "JavaScript",
    subtitle: "Master core programming logic, DOM interactivity, and async APIs.",
    overview:
      "Go from zero programming experience to building interactive, API-driven web applications using modern ES6+ JavaScript in browser-based coding tools.",
    beginnerPriceKobo: 3500000,
    intermediatePriceKobo: 4500000,
    toolsRequired: [
      "GitHub Codespaces",
      "Browser DevTools Console",
      "PlayCode / CodePen",
      "GitHub Pages",
    ],
    targetOutcomes: [
      "Write clean ES6+ JavaScript using variables, functions, arrays, objects, and control flow.",
      "Manipulate the DOM, handle user events, and persist state in localStorage.",
      "Consume REST APIs cleanly with async/await, error handling, and loading states.",
      "Build and deploy a complete interactive web application for your portfolio.",
    ],
    capstoneTitle: "Interactive SME Expense & Invoice Tracker Web App",
    capstoneBrief:
      "Build a mobile-first JavaScript app with add/edit/delete transactions, category filtering, NGN currency formatting, localStorage persistence, and live exchange-rate API lookup.",
    weeklyTopics: [
      {
        title: "Variables, Data Types & Operators",
        topics: [
          "let vs const",
          "Strings, numbers & booleans",
          "Template literals",
          "Console debugging",
        ],
        practice: "Build a Naira-to-kobo price converter in the browser console.",
        assignment: "Write 5 utility functions for receipts, discounts, and greetings.",
        readingTitle: "MDN JS First Steps",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/First_steps",
      },
      {
        title: "Conditionals, Loops & Problem Solving",
        topics: [
          "if/else & switch",
          "Comparison & logical ops",
          "for & while loops",
          "Tracing logic step by step",
        ],
        practice: "Write a grading classifier that maps scores (0–100) to grades.",
        assignment: "Build a quiz score evaluator with pass/fail summary logic.",
        readingTitle: "MDN Building Blocks",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks",
      },
      {
        title: "Functions, Scope & Clean Code",
        topics: [
          "Function declarations & arrows",
          "Parameters & return values",
          "Block scope",
          "Pure functions",
        ],
        practice: "Refactor repetitive calculation code into reusable pure functions.",
        assignment: "Create a mini library of 6 tested business calculation functions.",
        readingTitle: "MDN Functions",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions",
      },
      {
        title: "Arrays & Objects for Real-World Data",
        topics: [
          "Object literals & destructuring",
          "map, filter, reduce",
          "Sorting & searching",
          "Nested JSON structures",
        ],
        practice: "Filter and summarize a list of 20 student enrollment records.",
        assignment: "Build a course catalog search and category summary script.",
        readingTitle: "MDN Working with Objects",
        readingUrl:
          "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects",
      },
      {
        title: "DOM Manipulation & Event Handling",
        topics: [
          "querySelector & DOM tree",
          "addEventListener",
          "Form submission handling",
          "Dynamic rendering",
        ],
        practice: "Build an interactive study task checklist in the browser.",
        assignment: "Create a live budget calculator UI with instant totals.",
        readingTitle: "MDN Manipulating Documents",
        readingUrl:
          "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Client-side_web_APIs/Manipulating_documents",
      },
      {
        title: "Beginner Milestone: Interactive Study Planner",
        topics: [
          "localStorage persistence",
          "JSON.stringify/parse",
          "Input validation",
          "Beginner review",
        ],
        practice: "Save and reload user tasks across browser refreshes.",
        assignment: "Submit a deployed interactive Weekly Study Planner (Beginner Milestone).",
        readingTitle: "MDN Web Storage API",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API",
      },
      {
        title: "Modern ES6+ Modules & Error Handling",
        topics: [
          "import/export modules",
          "Spread/rest & optional chaining",
          "try/catch & custom Errors",
          "Defensive coding",
        ],
        practice: "Split a single-file script into clean ES modules.",
        assignment: "Refactor your planner into modular state, storage, and UI files.",
        readingTitle: "MDN JavaScript Modules",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules",
      },
      {
        title: "Asynchronous JavaScript: Promises & Async/Await",
        topics: [
          "Event loop basics",
          "Promises & chaining",
          "async/await",
          "Handling timeouts & retries",
        ],
        practice: "Simulate sequential and parallel async tasks with Promise.all.",
        assignment: "Build an async task runner with loading and retry UI.",
        readingTitle: "MDN Async JS",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous",
      },
      {
        title: "Working with REST APIs & Fetch",
        topics: [
          "HTTP methods & status codes",
          "fetch() & JSON parsing",
          "Empty/loading/error states",
          "AbortController",
        ],
        practice: "Fetch and display live data from a public REST API.",
        assignment: "Build a searchable country & currency explorer using fetch().",
        readingTitle: "MDN Fetch API",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
      },
      {
        title: "State Management & Client-Side Architecture",
        topics: [
          "Single source of truth",
          "Unidirectional data flow",
          "Event delegation",
          "Debouncing search inputs",
        ],
        practice: "Implement debounced live search across 100 items.",
        assignment: "Build a multi-filter data table with sorting and pagination.",
        readingTitle: "javascript.info Events",
        readingUrl: "https://javascript.info/event-delegation",
      },
      {
        title: "Testing JavaScript & Debugging in Production",
        topics: [
          "Unit testing with Vitest",
          "Edge-case testing",
          "Browser breakpoints",
          "Avoiding XSS with textContent",
        ],
        practice: "Write 8 unit tests for your utility functions.",
        assignment: "Achieve >85% unit test coverage on your capstone core logic.",
        readingTitle: "Vitest Getting Started",
        readingUrl: "https://vitest.dev/guide/",
      },
      {
        title: "Capstone Project: SME Expense & Invoice Tracker",
        topics: ["End-to-end integration", "Mobile QA", "Deployment", "Code walkthrough"],
        practice: "Run full QA on mobile viewport and offline reload.",
        assignment: "Submit your deployed SME Expense & Invoice Tracker + README.",
        readingTitle: "MDN Deploying Apps",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing",
      },
    ],
  },
  {
    slug: "react",
    categorySlug: "web-development",
    title: "React",
    subtitle: "Build modern, component-driven front-end applications.",
    overview:
      "Learn React from first principles—JSX, components, props, hooks, forms, routing, API data fetching, and testing—building job-ready interfaces in browser-based workspaces.",
    beginnerPriceKobo: 4000000,
    intermediatePriceKobo: 5000000,
    toolsRequired: [
      "StackBlitz / GitHub Codespaces",
      "Vite + React",
      "React Developer Tools",
      "Vercel (Free Tier)",
    ],
    targetOutcomes: [
      "Architect reusable, accessible React components with clean props and composition.",
      "Manage local and shared state effectively using useState, useEffect, useReducer, and Context.",
      "Build multi-page React apps with client routing, validated forms, and REST API integration.",
      "Test components with React Testing Library and deploy live to Vercel.",
    ],
    capstoneTitle: "Full-Featured Course & Event Booking Web App in React",
    capstoneBrief:
      "Build and deploy a multi-page React application with search/filtering, detail pages, saved bookmarks, validated booking form, loading/error states, and automated component tests.",
    weeklyTopics: [
      {
        title: "React Mental Model, JSX & Components",
        topics: ["Declarative UI", "JSX rules", "Functional components", "Composing layouts"],
        practice: "Create a CourseCard component in StackBlitz.",
        assignment: "Build a static multi-section landing page using 5 modular components.",
        readingTitle: "React Quick Start",
        readingUrl: "https://react.dev/learn",
      },
      {
        title: "Props, Conditional Rendering & Lists",
        topics: [
          "Passing & typing props",
          "Keys in lists",
          "Conditional UI",
          "Children composition",
        ],
        practice: "Render a dynamic list of courses with Free/Paid badges.",
        assignment: "Build a reusable Card, Badge, and CourseGrid component set.",
        readingTitle: "React Passing Props",
        readingUrl: "https://react.dev/learn/passing-props-to-a-component",
      },
      {
        title: "Interactive State with useState",
        topics: [
          "State snapshots",
          "Updating arrays & objects immutably",
          "Controlled inputs",
          "Lifting state up",
        ],
        practice: "Add live search and category tabs to your CourseGrid.",
        assignment: "Build an interactive quiz component with live score feedback.",
        readingTitle: "React Managing State",
        readingUrl: "https://react.dev/learn/managing-state",
      },
      {
        title: "Forms, Validation & Accessible UI",
        topics: [
          "Controlled forms",
          "Field-level validation",
          "Error banners & ARIA",
          "Submit states",
        ],
        practice: "Build a validated student registration form.",
        assignment: "Create a multi-field course enrollment form with clear error states.",
        readingTitle: "React Responding to Events",
        readingUrl: "https://react.dev/learn/responding-to-events",
      },
      {
        title: "Side Effects & Data Fetching with useEffect",
        topics: [
          "Effect lifecycle & cleanup",
          "Fetching remote JSON",
          "Loading skeletons",
          "Error recovery",
        ],
        practice: "Fetch live articles and render loading skeletons.",
        assignment: "Build a live API dashboard with refresh and error retry.",
        readingTitle: "React Synchronizing with Effects",
        readingUrl: "https://react.dev/learn/synchronizing-with-effects",
      },
      {
        title: "Beginner Milestone: Interactive Catalog App",
        topics: [
          "Component organization",
          "Responsive styling",
          "State persistence",
          "Beginner review",
        ],
        practice: "Deploy your catalog preview to Vercel.",
        assignment: "Submit your deployed Beginner React Catalog App.",
        readingTitle: "Vite React Guide",
        readingUrl: "https://vite.dev/guide/",
      },
      {
        title: "Client-Side Routing & Multi-Page Layouts",
        topics: [
          "React Router setup",
          "Dynamic route params",
          "Nested layouts",
          "404 & fallback routes",
        ],
        practice: "Add /courses and /courses/:slug pages.",
        assignment: "Convert your app into a multi-page routed experience with shared nav.",
        readingTitle: "React Router Docs",
        readingUrl: "https://reactrouter.com/",
      },
      {
        title: "Custom Hooks & Reusable Logic",
        topics: [
          "Extracting custom hooks",
          "useLocalStorage & useDebounce",
          "Separation of concerns",
          "Hook rules",
        ],
        practice: "Write a reusable useFetch and useDebounce hook.",
        assignment: "Refactor data fetching and search across 3 pages using custom hooks.",
        readingTitle: "React Custom Hooks",
        readingUrl: "https://react.dev/learn/reusing-logic-with-custom-hooks",
      },
      {
        title: "Shared State: Context API & useReducer",
        topics: [
          "Prop drilling vs Context",
          "useReducer patterns",
          "Auth/Theme providers",
          "Avoiding unnecessary re-renders",
        ],
        practice: "Build a shopping/enrollment cart provider with useReducer.",
        assignment: "Implement global bookmarking and notification toast context.",
        readingTitle: "React Scaling Up with Reducer and Context",
        readingUrl: "https://react.dev/learn/scaling-up-with-reducer-and-context",
      },
      {
        title: "Performance Optimization & Code Splitting",
        topics: [
          "React.lazy & Suspense",
          "useMemo & useCallback wisely",
          "Bundle size budgeting",
          "Low-bandwidth UX",
        ],
        practice: "Lazy-load heavy dashboard routes and measure bundle savings.",
        assignment: "Optimize a slow list-rendering page and document improvements.",
        readingTitle: "React Reference Hooks",
        readingUrl: "https://react.dev/reference/react",
      },
      {
        title: "Testing React Apps with Vitest & RTL",
        topics: [
          "Testing user behavior",
          "userEvent interactions",
          "Mocking API responses",
          "Accessible queries",
        ],
        practice: "Write tests for form validation and modal interactions.",
        assignment: "Deliver a React test suite covering happy and failure paths.",
        readingTitle: "Testing Library Docs",
        readingUrl: "https://testing-library.com/docs/react-testing-library/intro/",
      },
      {
        title: "Capstone Project: Deploy Production React App",
        topics: [
          "Production build",
          "Environment variables",
          "Vercel deployment",
          "Capstone presentation",
        ],
        practice: "Run Lighthouse and mobile testing on your Vercel URL.",
        assignment: "Submit your live React Capstone URL, repo, and test coverage report.",
        readingTitle: "Vercel Deployment Docs",
        readingUrl: "https://vercel.com/docs",
      },
    ],
  },
  {
    slug: "sql",
    categorySlug: "data-and-databases",
    title: "SQL",
    subtitle: "Query, join, aggregate, and design relational databases.",
    overview:
      "Master SQL from zero background using browser-based SQLite and PostgreSQL sandboxes. Learn to answer business questions, clean data, optimize queries, and design clean database schemas.",
    beginnerPriceKobo: 3000000,
    intermediatePriceKobo: 4000000,
    toolsRequired: ["SQLite Online (Browser)", "DB Fiddle (PostgreSQL)", "dbdiagram.io"],
    targetOutcomes: [
      "Write accurate SELECT, WHERE, ORDER BY, GROUP BY, and HAVING queries.",
      "Combine multi-table business datasets using INNER, LEFT, RIGHT, and SELF JOINs.",
      "Use CTEs, subqueries, and window functions (ROW_NUMBER, RANK, running totals).",
      "Design normalized relational schemas with primary/foreign keys and indexes.",
    ],
    capstoneTitle: "E-Commerce & Fintech Revenue Analytics SQL Suite",
    capstoneBrief:
      "Design a 6-table normalized schema, load realistic Nigerian e-commerce data, and author 12 executive SQL queries (cohort retention, top products, MoM growth, churn flags) with index recommendations.",
    weeklyTopics: [
      {
        title: "Relational Databases & Basic SELECT Queries",
        topics: [
          "Tables, rows & columns",
          "SELECT & aliases",
          "DISTINCT & LIMIT",
          "Sorting with ORDER BY",
        ],
        practice: "Run your first 10 queries on a retail orders dataset in SQLite Online.",
        assignment: "Write 8 business lookup queries for a Lagos retail store.",
        readingTitle: "SQLBolt Lesson 1",
        readingUrl: "https://sqlbolt.com/",
      },
      {
        title: "Filtering Data with WHERE & Pattern Matching",
        topics: [
          "Comparison operators",
          "AND/OR/NOT precedence",
          "IN, BETWEEN, LIKE",
          "Handling NULL values",
        ],
        practice: "Filter customer segments by city, date range, and spend.",
        assignment: "Produce a filtered marketing target list with NULL-safe logic.",
        readingTitle: "PostgreSQL SELECT Docs",
        readingUrl: "https://www.postgresql.org/docs/current/queries.html",
      },
      {
        title: "Aggregations: COUNT, SUM, AVG & GROUP BY",
        topics: [
          "Aggregate functions",
          "GROUP BY rules",
          "HAVING vs WHERE",
          "Rounding & formatting",
        ],
        practice: "Calculate total revenue and average order value per category.",
        assignment: "Build a monthly sales summary report across 5 regions.",
        readingTitle: "SQLite Aggregate Functions",
        readingUrl: "https://www.sqlite.org/lang_aggfunc.html",
      },
      {
        title: "Joining Tables: INNER & LEFT JOIN",
        topics: [
          "Primary & foreign keys",
          "INNER JOIN",
          "LEFT JOIN & finding missing rows",
          "Multi-table joins",
        ],
        practice: "Join orders, customers, and products to list full receipts.",
        assignment: "Identify inactive customers who registered but never purchased.",
        readingTitle: "PostgreSQL Joins",
        readingUrl: "https://www.postgresql.org/docs/current/tutorial-join.html",
      },
      {
        title: "Data Transformation: CASE, Dates & Strings",
        topics: [
          "CASE WHEN bucketing",
          "String functions",
          "Date extraction & intervals",
          "COALESCE",
        ],
        practice: "Bucket customers into Bronze, Silver, and Gold spend tiers.",
        assignment: "Clean messy customer phone/city columns and segment orders.",
        readingTitle: "PostgreSQL Conditional Expressions",
        readingUrl: "https://www.postgresql.org/docs/current/functions-conditional.html",
      },
      {
        title: "Beginner Milestone: Retail Operations Query Pack",
        topics: [
          "Query readability",
          "Validating row counts",
          "Avoiding join fan-out",
          "Beginner review",
        ],
        practice: "Cross-check totals before and after joins.",
        assignment: "Submit 10 verified SQL queries answering stakeholder KPIs.",
        readingTitle: "SQL Style Guide",
        readingUrl: "https://www.sqlstyle.guide/",
      },
      {
        title: "Subqueries & Common Table Expressions (CTEs)",
        topics: [
          "Scalar & table subqueries",
          "WITH clause CTEs",
          "Chaining CTEs",
          "Readability & debugging",
        ],
        practice: "Rewrite nested subqueries as clean multi-step CTEs.",
        assignment: "Calculate above-average stores using CTE pipelines.",
        readingTitle: "PostgreSQL WITH Queries",
        readingUrl: "https://www.postgresql.org/docs/current/queries-with.html",
      },
      {
        title: "Window Functions for Analytics",
        topics: [
          "OVER() & PARTITION BY",
          "ROW_NUMBER, RANK, DENSE_RANK",
          "LAG & LEAD",
          "Running totals",
        ],
        practice: "Rank top 3 products per category without collapsing rows.",
        assignment: "Compute month-over-month revenue growth and running totals.",
        readingTitle: "PostgreSQL Window Functions",
        readingUrl: "https://www.postgresql.org/docs/current/tutorial-window.html",
      },
      {
        title: "Set Operations & Cohort Analysis",
        topics: [
          "UNION vs UNION ALL",
          "INTERSECT & EXCEPT",
          "First-purchase cohorts",
          "Retention tables",
        ],
        practice: "Build a 3-month student retention table.",
        assignment: "Deliver a cohort retention query for subscription renewals.",
        readingTitle: "PostgreSQL Combining Queries",
        readingUrl: "https://www.postgresql.org/docs/current/queries-union.html",
      },
      {
        title: "Database Design, Normalization & Constraints",
        topics: [
          "1NF, 2NF, 3NF",
          "NOT NULL, UNIQUE, CHECK",
          "Foreign key cascade rules",
          "ER modeling",
        ],
        practice: "Draw an ER diagram for a clinic booking system in dbdiagram.io.",
        assignment: "Write DDL CREATE TABLE scripts for a normalized LMS module.",
        readingTitle: "PostgreSQL Constraints",
        readingUrl: "https://www.postgresql.org/docs/current/ddl-constraints.html",
      },
      {
        title: "Indexes, EXPLAIN & Query Optimization",
        topics: [
          "B-Tree indexes",
          "Composite index order",
          "Reading EXPLAIN ANALYZE",
          "SARGable predicates",
        ],
        practice: "Compare query plans before and after adding a composite index.",
        assignment: "Optimize 5 slow reporting queries and document plan speedups.",
        readingTitle: "Use The Index, Luke",
        readingUrl: "https://use-the-index-luke.com/",
      },
      {
        title: "Capstone Project: Fintech & E-Commerce SQL Suite",
        topics: [
          "End-to-end schema",
          "Executive SQL pack",
          "Performance checklist",
          "Documentation",
        ],
        practice: "Run full script in DB Fiddle with zero errors.",
        assignment: "Submit your SQL Capstone DDL, seed data, and 12 executive queries.",
        readingTitle: "DB Fiddle",
        readingUrl: "https://www.db-fiddle.com/",
      },
    ],
  },
  {
    slug: "excel",
    categorySlug: "data-and-databases",
    title: "Excel",
    subtitle: "From core formulas and data cleaning to executive dashboards.",
    overview:
      "Build workplace-ready spreadsheet mastery using Excel for the Web or Google Sheets—covering formulas, lookups, PivotTables, data cleaning, financial modeling, and dashboards.",
    beginnerPriceKobo: 2500000,
    intermediatePriceKobo: 3500000,
    toolsRequired: ["Microsoft Excel for the Web (Free)", "Google Sheets (Browser/Tablet)"],
    targetOutcomes: [
      "Build error-free formulas using IF, SUMIFS, COUNTIFS, XLOOKUP, and INDEX/MATCH.",
      "Clean messy real-world datasets using text functions, deduplication, and data validation.",
      "Summarize thousands of rows instantly with PivotTables, slicers, and charts.",
      "Design an interactive executive KPI dashboard for business decision-making.",
    ],
    capstoneTitle: "Interactive SME Sales, Inventory & Cash-Flow Dashboard",
    capstoneBrief:
      "Clean a 2,000-row messy sales export, build a normalized lookup model, construct 4 PivotTables with slicers, and present a 1-page executive dashboard with written insights.",
    weeklyTopics: [
      {
        title: "Spreadsheet Foundations & Clean Formatting",
        topics: [
          "Workbooks & tables",
          "Relative vs absolute ($A$1)",
          "Number & NGN currency formatting",
          "Keyboard shortcuts",
        ],
        practice: "Format a monthly household & SME budget cleanly.",
        assignment: "Build a structured personal expense sheet with auto-totals.",
        readingTitle: "Microsoft Excel Basics",
        readingUrl: "https://support.microsoft.com/en-us/excel",
      },
      {
        title: "Core Math, Stats & Logical Formulas",
        topics: ["SUM, AVERAGE, MIN, MAX", "IF, AND, OR", "Nested IF & IFS", "IFERROR hygiene"],
        practice: "Build an automated student pass/fail & honours grader.",
        assignment: "Create a sales commission calculator with tiered bonuses.",
        readingTitle: "Excel Functions Guide",
        readingUrl:
          "https://support.microsoft.com/en-us/office/excel-functions-by-category-5f91f4e9-7b42-46d2-9bd1-63f26486c0eb",
      },
      {
        title: "Conditional Aggregation: SUMIFS & COUNTIFS",
        topics: ["SUMIF vs SUMIFS", "COUNTIFS & AVERAGEIFS", "Wildcards", "Date-range criteria"],
        practice: "Summarize sales by branch, product, and month.",
        assignment: "Build a regional revenue summary matrix without PivotTables.",
        readingTitle: "SUMIFS Documentation",
        readingUrl:
          "https://support.microsoft.com/en-us/office/sumifs-function-c9e748f5-7ea7-455d-9406-611cebce642b",
      },
      {
        title: "Data Cleaning & Text/Date Functions",
        topics: [
          "TRIM, CLEAN, PROPER",
          "TEXTSPLIT & LEFT/MID/RIGHT",
          "DATE, EOMONTH, DATEDIF",
          "Remove duplicates",
        ],
        practice: "Standardize 200 messy customer names, dates, and phone numbers.",
        assignment: "Deliver a cleaned, audit-ready customer contact dataset.",
        readingTitle: "Top Ten Ways to Clean Data",
        readingUrl:
          "https://support.microsoft.com/en-us/office/top-ten-ways-to-clean-your-data-2844b620-677c-47a7-ac3e-c2e157d1db19",
      },
      {
        title: "Lookup Mastery: XLOOKUP, VLOOKUP & INDEX/MATCH",
        topics: ["VLOOKUP limits", "XLOOKUP exact & fallback", "INDEX/MATCH", "Two-way lookups"],
        practice: "Link an orders sheet to a product pricing master table.",
        assignment: "Build an automated invoice generator using XLOOKUP.",
        readingTitle: "XLOOKUP Guide",
        readingUrl:
          "https://support.microsoft.com/en-us/office/xlookup-function-b7fd680e-6d10-43e6-84f9-88eae8bf5929",
      },
      {
        title: "Beginner Milestone: Clean Business Workbook",
        topics: [
          "Structured Excel Tables",
          "Data Validation dropdowns",
          "Conditional formatting",
          "Beginner review",
        ],
        practice: "Add dropdown validation and overdue highlighting.",
        assignment: "Submit your Beginner Inventory & Invoice Workbook.",
        readingTitle: "Overview of Excel Tables",
        readingUrl:
          "https://support.microsoft.com/en-us/office/overview-of-excel-tables-7ab0bb7d-3a9e-4b56-a3c9-6c94334e492c",
      },
      {
        title: "PivotTables & Slicers for Rapid Analysis",
        topics: [
          "Creating PivotTables",
          "Grouping dates & numbers",
          "% of Grand Total",
          "Slicers & timelines",
        ],
        practice: "Analyze 1,500 sales rows across 4 dimensions in 10 minutes.",
        assignment: "Build a multi-pivot performance pack with interactive slicers.",
        readingTitle: "Create a PivotTable",
        readingUrl:
          "https://support.microsoft.com/en-us/office/create-a-pivottable-to-analyze-worksheet-data-a9a84538-bfe9-40a9-a8e9-f99134456576",
      },
      {
        title: "Business Charts & Visual Storytelling",
        topics: [
          "Choosing the right chart",
          "Bar, line & combo charts",
          "Removing chart junk",
          "Accessible color palettes",
        ],
        practice: "Redesign a cluttered 3D pie chart into a clear sorted bar chart.",
        assignment: "Create a 4-chart monthly performance visual pack.",
        readingTitle: "Storytelling with Data",
        readingUrl: "https://www.storytellingwithdata.com/chart-guide",
      },
      {
        title: "Dynamic Arrays & Modern Excel Formulas",
        topics: [
          "FILTER, SORT, UNIQUE",
          "Dynamic dropdowns",
          "Spill ranges",
          "Combining FILTER + SORT",
        ],
        practice: "Build a live search box inside a worksheet using FILTER.",
        assignment: "Create a self-updating Top-10 Products report.",
        readingTitle: "Dynamic Array Formulas",
        readingUrl:
          "https://support.microsoft.com/en-us/office/dynamic-array-formulas-and-spilled-array-behavior-205c6b06-03ba-4151-89a1-87a7eb36e531",
      },
      {
        title: "Financial & Operational Modeling Basics",
        topics: [
          "3-tab model structure (Inputs/Calc/Output)",
          "Sensitivity tables",
          "PMT & NPV basics",
          "Scenario toggles",
        ],
        practice: "Build a 12-month cash-flow forecast for a small shop.",
        assignment: "Submit a Best/Base/Worst-case business profitability model.",
        readingTitle: "Corporate Finance Institute Excel",
        readingUrl: "https://corporatefinanceinstitute.com/resources/excel/",
      },
      {
        title: "Power Query / Automated Data Workflows",
        topics: [
          "Importing CSVs cleanly",
          "Repeatable cleaning steps",
          "Appending monthly files",
          "Refreshable pipelines",
        ],
        practice: "Automate cleaning of 3 monthly CSV exports.",
        assignment: "Document and deliver a repeatable data-cleaning workflow.",
        readingTitle: "About Power Query",
        readingUrl:
          "https://support.microsoft.com/en-us/office/about-power-query-in-excel-7104fbee-9e62-4cb9-a02e-5bfb1a6c536a",
      },
      {
        title: "Capstone Project: Executive Business Dashboard",
        topics: ["Dashboard layout grid", "KPI cards & sparklines", "Executive memo", "QA audit"],
        practice: "Peer-audit every formula for zero #REF! or #N/A errors.",
        assignment: "Submit your interactive Excel Capstone Workbook + 1-page insight brief.",
        readingTitle: "Excel Dashboard Design",
        readingUrl: "https://support.microsoft.com/en-us/excel",
      },
    ],
  },
  {
    slug: "python-for-data",
    categorySlug: "data-and-databases",
    title: "Python for Data",
    subtitle: "Clean, analyze, and visualize datasets using Python and pandas.",
    overview:
      "Learn Python programming from scratch in free Google Colab notebooks—progressing through core Python, NumPy, pandas DataFrames, data cleaning, Matplotlib/Seaborn charts, and reproducible analysis.",
    beginnerPriceKobo: 3500000,
    intermediatePriceKobo: 4500000,
    toolsRequired: ["Google Colab (Free Browser Notebooks)", "Kaggle Datasets", "GitHub"],
    targetOutcomes: [
      "Write clean Python scripts using lists, dicts, functions, loops, and comprehensions.",
      "Load, inspect, filter, merge, and aggregate CSV/Excel/JSON data with pandas.",
      "Handle missing values, duplicates, date parsing, and outliers systematically.",
      "Create clear publication-ready charts and a reproducible capstone notebook.",
    ],
    capstoneTitle: "End-to-End Exploratory Data Analysis Notebook on Real Dataset",
    capstoneBrief:
      "Select a public African/global economic, health, or retail dataset; clean it in pandas; run segmented analysis; produce 6 clean visuals; and write 5 actionable recommendations in Google Colab.",
    weeklyTopics: [
      {
        title: "Python Basics in Google Colab",
        topics: [
          "Colab notebooks & Markdown",
          "Variables & types",
          "Strings & f-strings",
          "Basic math",
        ],
        practice: "Create your first Colab notebook computing business metrics.",
        assignment: "Submit a documented Colab notebook with 6 calculation cells.",
        readingTitle: "Python Official Tutorial",
        readingUrl: "https://docs.python.org/3/tutorial/",
      },
      {
        title: "Lists, Dictionaries & Control Flow",
        topics: ["Lists & slicing", "Dictionaries", "if/elif/else", "for loops"],
        practice: "Loop through a list of transaction dicts to sum categories.",
        assignment: "Build a Python student gradebook analyzer.",
        readingTitle: "Python Data Structures",
        readingUrl: "https://docs.python.org/3/tutorial/datastructures.html",
      },
      {
        title: "Functions, Comprehensions & File I/O",
        topics: [
          "def & type hints",
          "List/dict comprehensions",
          "Reading CSV/JSON",
          "Error handling",
        ],
        practice: "Parse a raw CSV file using Python's csv module.",
        assignment: "Write reusable data-cleaning helper functions.",
        readingTitle: "Python Functions",
        readingUrl: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions",
      },
      {
        title: "Introduction to NumPy & pandas Series/DataFrames",
        topics: [
          "NumPy arrays & vectorization",
          "pd.read_csv()",
          "head, info, describe",
          "Selecting columns & rows (.loc/.iloc)",
        ],
        practice: "Inspect a 10,000-row retail dataset in Colab.",
        assignment: "Submit a dataset profiling notebook summarizing shape, types, and KPIs.",
        readingTitle: "pandas 10-Minute Guide",
        readingUrl: "https://pandas.pydata.org/docs/user_guide/10min.html",
      },
      {
        title: "Filtering, Sorting & Creating Derived Columns",
        topics: ["Boolean masks", "query() syntax", "assign() & vectorized ops", "value_counts()"],
        practice: "Filter high-value orders and compute profit margins.",
        assignment: "Analyze top-performing products and regions in pandas.",
        readingTitle: "pandas Indexing & Selecting",
        readingUrl: "https://pandas.pydata.org/docs/user_guide/indexing.html",
      },
      {
        title: "Beginner Milestone: Clean Data Profiling Report",
        topics: [
          "Notebook structure",
          "Reproducible runs",
          "Markdown narration",
          "Beginner review",
        ],
        practice: "Restart & Run All to verify zero errors.",
        assignment: "Submit your Beginner Python Data Profiling Notebook.",
        readingTitle: "Google Colab Guide",
        readingUrl: "https://colab.research.google.com/",
      },
      {
        title: "Data Cleaning at Scale with pandas",
        topics: [
          "Missing data strategies (dropna/fillna)",
          "Duplicates",
          "String cleaning (.str)",
          "Type conversion",
        ],
        practice: "Clean a messy survey CSV with inconsistent casing and nulls.",
        assignment: "Deliver a repeatable cleaning pipeline with before/after checks.",
        readingTitle: "pandas Missing Data",
        readingUrl: "https://pandas.pydata.org/docs/user_guide/missing_data.html",
      },
      {
        title: "Grouping, Pivoting & Merging Datasets",
        topics: ["groupby() & agg()", "pivot_table()", "merge() (inner/left)", "concat()"],
        practice: "Join customer, order, and product CSVs into one analysis table.",
        assignment: "Build a multi-table revenue and retention breakdown.",
        readingTitle: "pandas GroupBy",
        readingUrl: "https://pandas.pydata.org/docs/user_guide/groupby.html",
      },
      {
        title: "Time-Series Analysis & Date Operations",
        topics: [
          "pd.to_datetime()",
          "Resampling (D/W/M)",
          "Rolling averages",
          "Period-over-period change",
        ],
        practice: "Plot 7-day rolling revenue trends.",
        assignment: "Analyze seasonal demand patterns across 24 months of sales.",
        readingTitle: "pandas Time Series",
        readingUrl: "https://pandas.pydata.org/docs/user_guide/timeseries.html",
      },
      {
        title: "Data Visualization with Matplotlib & Seaborn",
        topics: [
          "Figure & axes basics",
          "Bar, line, histogram & boxplot",
          "Annotations & labels",
          "Accessible palettes",
        ],
        practice: "Build 4 clean, labeled charts with Navy and Orange highlights.",
        assignment: "Create a visual exploratory report with 5 publication-ready charts.",
        readingTitle: "Seaborn Tutorial",
        readingUrl: "https://seaborn.pydata.org/tutorial.html",
      },
      {
        title: "Working with APIs & Automating Reports",
        topics: [
          "requests.get() JSON",
          "Normalizing nested JSON",
          "Exporting clean Excel/CSV",
          "Basic statistical tests",
        ],
        practice: "Pull live public API data into a pandas DataFrame.",
        assignment: "Build an automated script that fetches API data and exports a summary CSV.",
        readingTitle: "Requests Library Docs",
        readingUrl: "https://requests.readthedocs.io/en/latest/",
      },
      {
        title: "Capstone Project: Full EDA & Insights Notebook",
        topics: [
          "End-to-end storytelling",
          "Code quality",
          "GitHub publishing",
          "Executive summary",
        ],
        practice: "Publish your notebook cleanly to GitHub.",
        assignment: "Submit your Capstone Colab/GitHub link + executive findings.",
        readingTitle: "Kaggle Datasets",
        readingUrl: "https://www.kaggle.com/datasets",
      },
    ],
  },
  {
    slug: "data-analysis",
    categorySlug: "data-and-databases",
    title: "Data Analysis",
    subtitle: "Turn raw business data into clear decisions and visual dashboards.",
    overview:
      "Learn the complete data analyst workflow—problem framing, KPI design, descriptive statistics, SQL/spreadsheet exploration, Tableau Public dashboards, and executive storytelling.",
    beginnerPriceKobo: 3500000,
    intermediatePriceKobo: 4500000,
    toolsRequired: [
      "Google Sheets / Excel Web",
      "SQLite Online",
      "Tableau Public (Free)",
      "Looker Studio",
    ],
    targetOutcomes: [
      "Translate vague stakeholder questions into measurable KPIs and analysis plans.",
      "Apply descriptive statistics, segmentation, and funnel/cohort analysis accurately.",
      "Build interactive public dashboards in Tableau Public and Looker Studio.",
      "Present data-backed business recommendations concisely to non-technical leaders.",
    ],
    capstoneTitle: "End-to-End Business Case Study & Interactive Tableau Public Dashboard",
    capstoneBrief:
      "Solve a realistic business problem (e.g. logistics delivery delays or fintech churn): clean data, analyze root causes, publish an interactive Tableau Public dashboard, and record a 1-page executive memo.",
    weeklyTopics: [
      {
        title: "The Data Analysis Lifecycle & Problem Framing",
        topics: [
          "Ask, Prepare, Process, Analyze, Share",
          "Defining KPIs & metrics",
          "Stakeholder briefs",
          "Avoiding vanity metrics",
        ],
        practice: "Convert 3 vague business questions into measurable KPIs.",
        assignment: "Write a 1-page Analysis Plan for a retail churn scenario.",
        readingTitle: "Google Data Analytics Overview",
        readingUrl: "https://grow.google/certificates/data-analytics/",
      },
      {
        title: "Data Quality, Bias & Cleaning Checklists",
        topics: [
          "Completeness & validity",
          "Sampling & selection bias",
          "Data dictionaries",
          "Audit logs",
        ],
        practice: "Audit a sample dataset and list 8 data quality defects.",
        assignment: "Submit a cleaned dataset with a documented data dictionary.",
        readingTitle: "Data Quality Dimensions",
        readingUrl: "https://www.tableau.com/learn/articles/what-is-data-cleaning",
      },
      {
        title: "Descriptive Statistics for Analysts",
        topics: [
          "Mean vs median vs mode",
          "Standard deviation & IQR",
          "Percentiles & outliers",
          "Distributions",
        ],
        practice: "Compare mean vs median salaries/order values and explain skew.",
        assignment: "Produce a statistical profile of regional store performance.",
        readingTitle: "Khan Academy Statistics",
        readingUrl: "https://www.khanacademy.org/math/statistics-probability",
      },
      {
        title: "Exploratory Analysis with Spreadsheets",
        topics: ["Segmentation", "PivotTables", "Cross-tabulation", "Spotting anomalies"],
        practice: "Segment customer orders by channel and payment method.",
        assignment: "Deliver a 3-segment exploratory findings workbook.",
        readingTitle: "Google Sheets Pivot Tables",
        readingUrl: "https://support.google.com/docs/answer/1272900",
      },
      {
        title: "Querying Analysis Datasets with SQL",
        topics: [
          "Filtering & aggregations",
          "Joining lookup tables",
          "Date cohorts",
          "Exporting clean views",
        ],
        practice: "Write 5 SQL queries to power a weekly KPI sheet.",
        assignment: "Submit a SQL + spreadsheet analysis of product returns.",
        readingTitle: "Mode SQL Tutorial",
        readingUrl: "https://mode.com/sql-tutorial/",
      },
      {
        title: "Beginner Milestone: Written Insight Brief",
        topics: [
          "Structuring findings",
          "Pyramid principle",
          "Evidence vs opinion",
          "Beginner review",
        ],
        practice: "Summarize 3 tables into 3 bullet recommendations.",
        assignment: "Submit your Beginner Exploratory Analysis Brief.",
        readingTitle: "Storytelling with Data Blog",
        readingUrl: "https://www.storytellingwithdata.com/blog",
      },
      {
        title: "Introduction to Tableau Public & Looker Studio",
        topics: [
          "Dimensions vs measures",
          "Connecting clean sources",
          "Marks card & filters",
          "Publishing online",
        ],
        practice: "Build and publish your first 2-chart Tableau Public workbook.",
        assignment: "Publish a regional sales explorer on Tableau Public.",
        readingTitle: "Tableau Public Resources",
        readingUrl: "https://public.tableau.com/app/learn/how-to-videos",
      },
      {
        title: "Calculated Fields, Parameters & KPI Cards",
        topics: [
          "Calculated fields",
          "YoY & MoM growth",
          "Interactive parameters",
          "Dynamic KPI banners",
        ],
        practice: "Add target-vs-actual KPI cards to your dashboard.",
        assignment: "Build an interactive margin & target simulator dashboard.",
        readingTitle: "Tableau Calculations",
        readingUrl:
          "https://help.tableau.com/current/pro/desktop/en-us/calculations_calculatedfields.htm",
      },
      {
        title: "Funnel, Retention & Cohort Analysis",
        topics: ["Conversion funnels", "Drop-off diagnosis", "Retention heatmaps", "LTV basics"],
        practice: "Map an e-commerce signup-to-purchase conversion funnel.",
        assignment: "Identify the biggest funnel bottleneck and quantify revenue upside.",
        readingTitle: "Amplitude Funnel Guide",
        readingUrl: "https://amplitude.com/blog/funnel-analysis",
      },
      {
        title: "Correlation, Causation & A/B Test Literacy",
        topics: [
          "Correlation vs causation",
          "Confounding variables",
          "A/B test setup",
          "Statistical significance basics",
        ],
        practice: "Evaluate a simulated landing-page A/B test result.",
        assignment: "Write an experiment readout recommending ship or iterate.",
        readingTitle: "Evan Miller A/B Tools",
        readingUrl: "https://www.evanmiller.org/ab-testing/",
      },
      {
        title: "Dashboard UX & Executive Communication",
        topics: [
          "Visual hierarchy",
          "Mobile dashboard layout",
          "Decluttering",
          "Handling tough questions",
        ],
        practice: "Critique and redesign a noisy executive dashboard.",
        assignment: "Deliver a refined dashboard + 5-slide executive deck.",
        readingTitle: "Tableau Dashboard Best Practices",
        readingUrl:
          "https://help.tableau.com/current/pro/desktop/en-us/dashboards_best_practices.htm",
      },
      {
        title: "Capstone Project: Portfolio Case Study",
        topics: ["Full case study writeup", "Public portfolio link", "Rubric QA", "Presentation"],
        practice: "Publish your dashboard and case study README.",
        assignment: "Submit your Tableau Public URL + executive recommendation memo.",
        readingTitle: "Tableau Public Gallery",
        readingUrl: "https://public.tableau.com/app/discover",
      },
    ],
  },
  {
    slug: "cloud-computing",
    categorySlug: "cloud",
    title: "Cloud Computing (AWS & Azure Fundamentals)",
    subtitle: "Understand cloud architecture, compute, storage, networking, and security.",
    overview:
      "Build practical cloud fluency across AWS and Microsoft Azure from zero background—covering cloud economics, IAM security, virtual machines, object storage, serverless, and cost controls.",
    beginnerPriceKobo: 4000000,
    intermediatePriceKobo: 5000000,
    toolsRequired: [
      "AWS Skill Builder / Free Tier",
      "Microsoft Learn Azure Sandbox (Free)",
      "Draw.io (Browser)",
    ],
    targetOutcomes: [
      "Explain IaaS, PaaS, SaaS, regions, availability zones, and the Shared Responsibility Model.",
      "Design secure cloud identity policies using IAM least privilege, MFA, and roles.",
      "Compare and select core AWS & Azure services for compute, storage, databases, and networking.",
      "Architect a fault-tolerant, cost-estimated cloud web application diagram.",
    ],
    capstoneTitle: "Production Cloud Architecture & Cost Blueprint (AWS / Azure)",
    capstoneBrief:
      "Design a highly available 3-tier web architecture for a Nigerian fintech/LMS app (networking, IAM, storage, managed Postgres, backups, monitoring) with a monthly pricing calculator estimate.",
    weeklyTopics: [
      {
        title: "Cloud Computing Fundamentals & Economics",
        topics: [
          "On-prem vs Cloud",
          "IaaS, PaaS, SaaS",
          "CapEx vs OpEx",
          "Regions & Availability Zones",
        ],
        practice: "Map 6 everyday apps to IaaS, PaaS, or SaaS.",
        assignment: "Write a 1-page cloud migration brief for a local SME.",
        readingTitle: "AWS Cloud Concepts",
        readingUrl: "https://aws.amazon.com/what-is-cloud-computing/",
      },
      {
        title: "Identity & Access Management (IAM & Entra ID)",
        topics: [
          "Root account protection",
          "Users, groups & roles",
          "Least privilege policies",
          "MFA enforcement",
        ],
        practice: "Draft a least-privilege JSON IAM policy for read-only S3 access.",
        assignment: "Design a role matrix for Student, Dev, and Admin cloud access.",
        readingTitle: "AWS IAM Best Practices",
        readingUrl: "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html",
      },
      {
        title: "Cloud Compute: VMs, Containers & Serverless",
        topics: [
          "AWS EC2 & Azure VMs",
          "Auto-scaling basics",
          "Docker containers overview",
          "Lambda & Azure Functions",
        ],
        practice: "Compare cost and fit of VM vs Serverless for 3 workloads.",
        assignment: "Recommend compute tiers for a startup LMS with traffic spikes.",
        readingTitle: "Microsoft Learn Azure Compute",
        readingUrl:
          "https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/",
      },
      {
        title: "Cloud Storage: Object, Block & File",
        topics: [
          "S3 & Azure Blob Storage",
          "Storage tiers & lifecycle rules",
          "Private buckets & signed URLs",
          "Encryption at rest",
        ],
        practice: "Configure a private bucket lifecycle policy for archival PDFs.",
        assignment: "Design a secure media storage plan with cost tiers.",
        readingTitle: "AWS S3 Documentation",
        readingUrl: "https://docs.aws.amazon.com/s3/",
      },
      {
        title: "Cloud Networking Basics: VPC, Subnets & DNS",
        topics: [
          "IP addresses & CIDR basics",
          "Public vs private subnets",
          "Security groups & firewalls",
          "DNS & CDNs",
        ],
        practice: "Diagram a 2-subnet VPC separating web servers from databases.",
        assignment: "Submit a labeled VPC/VNet architecture diagram in Draw.io.",
        readingTitle: "AWS VPC Overview",
        readingUrl: "https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html",
      },
      {
        title: "Beginner Milestone: Cloud Service Mapping",
        topics: [
          "AWS vs Azure service map",
          "Shared Responsibility Model",
          "Billing alerts",
          "Beginner review",
        ],
        practice: "Set up a zero-spend billing alert plan.",
        assignment: "Submit your AWS-to-Azure comparison & security checklist.",
        readingTitle: "Shared Responsibility Model",
        readingUrl: "https://aws.amazon.com/compliance/shared-responsibility-model/",
      },
      {
        title: "Managed Databases & Backups in the Cloud",
        topics: [
          "RDS / Azure Database for PostgreSQL",
          "Multi-AZ & read replicas",
          "Automated backups & RPO/RTO",
          "NoSQL vs Relational",
        ],
        practice: "Choose database tiers and backup windows for 3 apps.",
        assignment: "Write a backup & disaster-recovery runbook (RPO/RTO).",
        readingTitle: "AWS RDS Docs",
        readingUrl: "https://docs.aws.amazon.com/rds/",
      },
      {
        title: "High Availability, Load Balancing & Caching",
        topics: [
          "Application Load Balancers",
          "Health checks",
          "CDN edge caching (Cloudflare)",
          "Stateless app design",
        ],
        practice: "Trace a user request from Lagos through CDN to origin.",
        assignment: "Add HA and CDN caching to your 3-tier architecture.",
        readingTitle: "Cloudflare Learning Center",
        readingUrl: "https://www.cloudflare.com/learning/cdn/what-is-a-cdn/",
      },
      {
        title: "Cloud Security, Encryption & Compliance",
        topics: [
          "TLS in transit & KMS at rest",
          "Secrets Manager / Key Vault",
          "WAF & DDoS protection",
          "Audit trails (CloudTrail)",
        ],
        practice: "Identify 5 misconfigurations in a sample cloud setup.",
        assignment: "Produce a Cloud Security Hardening Checklist.",
        readingTitle: "AWS Well-Architected Security",
        readingUrl:
          "https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html",
      },
      {
        title: "Monitoring, Logging & Incident Response",
        topics: [
          "CloudWatch / Azure Monitor",
          "Metrics, logs & alarms",
          "Uptime checks",
          "Post-incident reviews",
        ],
        practice: "Define 5 actionable alerts (5xx rate, latency, CPU, disk, billing).",
        assignment: "Write a monitoring & alerting specification for a web LMS.",
        readingTitle: "AWS CloudWatch Docs",
        readingUrl: "https://docs.aws.amazon.com/cloudwatch/",
      },
      {
        title: "Infrastructure as Code & CI/CD Basics",
        topics: [
          "Why manual clicks drift",
          "Terraform / Bicep concepts",
          "GitHub Actions pipelines",
          "Staging vs Production",
        ],
        practice: "Read and annotate a sample Terraform S3 + Postgres config.",
        assignment: "Design a CI/CD deployment pipeline diagram with rollback steps.",
        readingTitle: "Terraform Introduction",
        readingUrl: "https://developer.hashicorp.com/terraform/intro",
      },
      {
        title: "Capstone Project: Production Architecture & Cost Plan",
        topics: [
          "AWS/Azure Pricing Calculator",
          "Architecture review",
          "Security & HA sign-off",
          "Presentation",
        ],
        practice: "Generate a monthly cost estimate in AWS Pricing Calculator.",
        assignment:
          "Submit your final Cloud Architecture Diagram, Cost Estimate, and Security Brief.",
        readingTitle: "AWS Pricing Calculator",
        readingUrl: "https://calculator.aws/",
      },
    ],
  },
  {
    slug: "prompt-engineering",
    categorySlug: "ai",
    title: "Prompt Engineering",
    subtitle: "Design reliable, repeatable AI prompts and workflows for real work.",
    overview:
      "Move beyond casual chatting with AI. Over 12 weeks you will learn structured prompting frameworks, evaluation, hallucination prevention, JSON/structured outputs, and domain-specific AI workflows.",
    beginnerPriceKobo: 3000000,
    intermediatePriceKobo: 4000000,
    toolsRequired: [
      "Google AI Studio (Free)",
      "ChatGPT / Gemini Web (Free)",
      "Google Docs / Sheets",
    ],
    targetOutcomes: [
      "Write clear, structured prompts using Role, Context, Task, Constraints, and Output Format.",
      "Apply few-shot prompting, step-by-step reasoning, and self-critique loops.",
      "Detect hallucinations, verify facts, and enforce strict JSON/table output schemas.",
      "Build a tested, reusable Prompt Playbook for a real career or business workflow.",
    ],
    capstoneTitle: "Evaluated Domain Prompt Playbook & Workflow System",
    capstoneBrief:
      "Design 10 production-grade prompt templates for a chosen domain (marketing, HR, operations, education, or software), test each across 5 edge cases, score outputs on a rubric, and document guardrails.",
    weeklyTopics: [
      {
        title: "How Large Language Models Actually Work",
        topics: [
          "Tokens & context windows",
          "Next-token prediction",
          "Temperature & determinism",
          "Strengths & blind spots",
        ],
        practice: "Test the same prompt at temperature 0 vs 1 in Google AI Studio.",
        assignment: "Document 5 tasks where LLMs excel and 5 where they fail without guardrails.",
        readingTitle: "Google Prompt Design Strategies",
        readingUrl: "https://ai.google.dev/gemini-api/docs/prompting-strategies",
      },
      {
        title: "The Structured Prompt Framework (RCTCF)",
        topics: [
          "Role & audience",
          "Context & constraints",
          "Task decomposition",
          "Explicit output format",
        ],
        practice: "Rewrite 3 vague prompts into structured RCTCF templates.",
        assignment: "Submit 5 before/after prompt upgrades with output comparisons.",
        readingTitle: "OpenAI Prompt Engineering",
        readingUrl: "https://platform.openai.com/docs/guides/prompt-engineering",
      },
      {
        title: "Few-Shot Prompting & Tone Control",
        topics: [
          "Zero-shot vs few-shot",
          "Selecting diverse examples",
          "Brand voice alignment",
          "Avoiding robotic AI phrasing",
        ],
        practice: "Train a prompt with 3 real Nigerian customer-support replies.",
        assignment: "Build a brand-voice email drafting prompt with 4 few-shot examples.",
        readingTitle: "Prompting Guide — Few-Shot",
        readingUrl: "https://www.promptingguide.ai/techniques/fewshot",
      },
      {
        title: "Structured Outputs: Tables, Markdown & JSON",
        topics: [
          "Enforcing schemas",
          "Extracting fields from messy text",
          "Handling missing values",
          "Validation checks",
        ],
        practice: "Extract invoice fields from 5 messy WhatsApp messages into JSON.",
        assignment: "Build a CV-to-JSON structured screening prompt.",
        readingTitle: "Gemini Structured Output",
        readingUrl: "https://ai.google.dev/gemini-api/docs/structured-output",
      },
      {
        title: "Reasoning, Decomposition & Prompt Chaining",
        topics: [
          "Breaking complex tasks into steps",
          "Sequential prompt chains",
          "Draft -> Critique -> Revise",
          "Verification prompts",
        ],
        practice: "Build a 3-step research-to-report prompt chain.",
        assignment: "Submit a chained workflow that turns meeting notes into action plans.",
        readingTitle: "Prompt Chaining Guide",
        readingUrl: "https://www.promptingguide.ai/techniques/prompt_chaining",
      },
      {
        title: "Beginner Milestone: Personal Productivity Prompt Kit",
        topics: [
          "Organizing prompt libraries",
          "Version notes",
          "Time-saved benchmarks",
          "Beginner review",
        ],
        practice: "Test your top 5 prompts on real weekly tasks.",
        assignment: "Submit your documented 5-Prompt Personal Productivity Kit.",
        readingTitle: "Anthropic Prompt Library",
        readingUrl: "https://docs.anthropic.com/en/prompt-library/library",
      },
      {
        title: "Preventing Hallucinations & Grounding with Sources",
        topics: [
          "Why hallucinations happen",
          "Grounding in provided text",
          "Citation requirements",
          "Abstention ('I don't know')",
        ],
        practice: "Write a strict Q&A prompt that refuses to answer outside a given policy doc.",
        assignment: "Test and harden a grounded FAQ assistant against 10 trick questions.",
        readingTitle: "Prompting Guide — Reliability",
        readingUrl: "https://www.promptingguide.ai/guides/optimizing-prompts",
      },
      {
        title: "Prompt Evaluation & Rubric Testing",
        topics: [
          "Test sets & edge cases",
          "Pass/fail rubrics",
          "Comparing prompt v1 vs v2",
          "Regression tracking",
        ],
        practice: "Score 10 test inputs in a Google Sheet evaluation matrix.",
        assignment: "Deliver an A/B prompt evaluation sheet proving measurable quality gain.",
        readingTitle: "LLM Evaluation Basics",
        readingUrl: "https://www.promptingguide.ai/",
      },
      {
        title: "Multimodal Prompting (Images, PDFs & Tables)",
        topics: [
          "Analyzing receipts & charts",
          "Summarizing long PDFs",
          "Extracting tables from scans",
          "Verification habits",
        ],
        practice: "Extract structured inventory data from a sample photo/PDF.",
        assignment: "Build a PDF-to-executive-brief analysis workflow.",
        readingTitle: "Gemini Multimodal Docs",
        readingUrl: "https://ai.google.dev/gemini-api/docs/vision",
      },
      {
        title: "Data, Coding & Spreadsheet Prompting",
        topics: [
          "Generating Excel & SQL formulas",
          "Explaining errors",
          "Writing test cases",
          "Reviewing AI code safely",
        ],
        practice: "Use AI to draft and verify 5 SQL queries and Excel formulas.",
        assignment: "Document a safe AI-assisted data cleaning workflow with human checks.",
        readingTitle: "Google AI Studio",
        readingUrl: "https://aistudio.google.com/",
      },
      {
        title: "AI Safety, Privacy, NDPR & Prompt Injection",
        topics: [
          "PII redaction before prompting",
          "Prompt injection attacks",
          "Copyright & attribution",
          "Organizational AI policies",
        ],
        practice: "Identify 5 prompt-injection vulnerabilities in a customer bot prompt.",
        assignment: "Write a 1-page Safe AI Usage & Privacy Policy for an SME.",
        readingTitle: "OWASP Top 10 for LLM Apps",
        readingUrl: "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
      },
      {
        title: "Capstone Project: Evaluated Domain Prompt Playbook",
        topics: ["10-template playbook", "Edge-case test matrix", "Usage SOP", "Portfolio publish"],
        practice: "Run final evaluation pass across all 10 templates.",
        assignment: "Submit your Capstone Prompt Playbook, Evaluation Sheet, and Guardrails Guide.",
        readingTitle: "Google AI Docs",
        readingUrl: "https://ai.google.dev/",
      },
    ],
  },
  {
    slug: "building-with-ai-tools",
    categorySlug: "ai",
    title: "Building with AI Tools",
    subtitle: "Plan, build, test, and ship real web apps with Lovable and AI builders.",
    overview:
      "Turn ideas into working software without years of prior coding. Over 12 weeks you will master product specification, prompting AI app builders (Lovable, v0, Bolt), Supabase/database wiring, testing, security hygiene, and live deployment.",
    beginnerPriceKobo: 3500000,
    intermediatePriceKobo: 4500000,
    toolsRequired: [
      "Lovable (Free Tier)",
      "Vercel v0 / Bolt.new",
      "Supabase (Free Tier)",
      "GitHub",
    ],
    targetOutcomes: [
      "Write clear PRDs, user flows, and data models that AI builders execute accurately.",
      "Build responsive multi-page apps iteratively using Lovable and similar AI tools.",
      "Connect authentication, PostgreSQL databases, and form validation cleanly.",
      "Audit AI-generated apps for security bugs, broken UX, and deploy live.",
    ],
    capstoneTitle: "Live Deployed Full-Stack Micro-SaaS / Business Web App",
    capstoneBrief:
      "Spec, build with Lovable/AI tools, connect to Supabase auth + database, run a security & mobile QA pass, and deploy a real working web app solving a local business or community problem.",
    weeklyTopics: [
      {
        title: "The AI-Assisted Builder Mindset & Tool Landscape",
        topics: [
          "Lovable, Bolt, v0 & Replit",
          "What AI builds well vs poorly",
          "Product thinking first",
          "Scoping an MVP",
        ],
        practice: "Generate your first single-page app in Lovable from a structured brief.",
        assignment: "Compare 2 AI builders on the same landing-page spec and document trade-offs.",
        readingTitle: "Lovable Documentation",
        readingUrl: "https://docs.lovable.dev/",
      },
      {
        title: "Writing Product Specs & User Flows for AI",
        topics: [
          "One-page PRD",
          "User stories & acceptance criteria",
          "Screen-by-screen inventory",
          "Avoiding scope creep",
        ],
        practice: "Write a structured 1-page PRD for an appointment booking app.",
        assignment: "Submit a complete PRD + wireframe sketch ready for AI generation.",
        readingTitle: "Product Spec Guide",
        readingUrl: "https://docs.lovable.dev/tips-tricks/prompting",
      },
      {
        title: "Iterative UI Prompting & Brand Consistency",
        topics: [
          "Setting color & typography rules",
          "Avoiding generic AI templates",
          "Responsive mobile checks",
          "Targeted component edits",
        ],
        practice: "Apply a custom Navy/Orange design system to a generated app.",
        assignment: "Build a polished 3-screen mobile-first UI with zero placeholder text.",
        readingTitle: "web.dev Responsive Basics",
        readingUrl: "https://web.dev/articles/responsive-web-design-basics",
      },
      {
        title: "Interactive State, Forms & Validations",
        topics: [
          "Client state & filtering",
          "Form validation UX",
          "Empty/loading/error states",
          "Testing edge cases",
        ],
        practice: "Add search, filters, and form validation to your app.",
        assignment: "Deliver a working interactive prototype with clean error handling.",
        readingTitle: "MDN Form Validation",
        readingUrl: "https://developer.mozilla.org/en-US/docs/Learn/Forms/Form_validation",
      },
      {
        title: "Debugging AI-Generated Code Effectively",
        topics: [
          "Reading console & network errors",
          "Targeted bug-fix prompts",
          "GitHub sync & rollback",
          "Preventing prompt loops",
        ],
        practice: "Connect your Lovable project to GitHub and revert a broken change.",
        assignment: "Document 5 real bugs you diagnosed and fixed using structured prompts.",
        readingTitle: "GitHub Docs Quickstart",
        readingUrl: "https://docs.github.com/en/get-started",
      },
      {
        title: "Beginner Milestone: Deployed Interactive MVP",
        topics: ["Live preview link", "Mobile testing", "User feedback", "Beginner review"],
        practice: "Share your live URL with 2 testers and log feedback.",
        assignment: "Submit your deployed Beginner Interactive MVP + feedback log.",
        readingTitle: "Vercel Quickstart",
        readingUrl: "https://vercel.com/docs",
      },
      {
        title: "Connecting a Real Database (Supabase / Postgres)",
        topics: [
          "Tables & relationships",
          "CRUD operations",
          "Environment variables",
          "Persisting user data",
        ],
        practice: "Wire a Supabase table to save and list booking records.",
        assignment: "Upgrade your MVP from mock data to live database persistence.",
        readingTitle: "Supabase Quickstart",
        readingUrl: "https://supabase.com/docs",
      },
      {
        title: "Authentication, Roles & Row-Level Security (RLS)",
        topics: [
          "Email/password auth",
          "Protected routes",
          "Why RLS matters",
          "Preventing data leaks",
        ],
        practice: "Enable Row-Level Security so users only read their own rows.",
        assignment: "Audit and verify RLS policies across all tables in your app.",
        readingTitle: "Supabase Row Level Security",
        readingUrl: "https://supabase.com/docs/guides/database/postgres/row-level-security",
      },
      {
        title: "Integrating External APIs, Email & Payments",
        topics: [
          "Webhooks & server functions",
          "Transactional emails",
          "Paystack checkout overview",
          "Keeping secrets server-side",
        ],
        practice: "Add a server-side edge function calling an external API safely.",
        assignment: "Implement an automated email notification or webhook test flow.",
        readingTitle: "Paystack Developer Docs",
        readingUrl: "https://paystack.com/docs/",
      },
      {
        title: "Automations & AI Features Inside Your App",
        topics: [
          "Adding AI summarize/classify endpoints",
          "Rate limiting API calls",
          "Cost caps",
          "Fallback UX",
        ],
        practice: "Add one useful, rate-limited AI helper feature to your app.",
        assignment: "Ship an AI-assisted feature with clear error fallback and validation.",
        readingTitle: "Gemini API Quickstart",
        readingUrl: "https://ai.google.dev/gemini-api/docs/quickstart",
      },
      {
        title: "Security, Performance & QA Audit for AI Apps",
        topics: [
          "Checking exposed API keys",
          "Input sanitization",
          "Mobile Lighthouse audit",
          "Writing smoke tests",
        ],
        practice: "Run a 10-point security & mobile QA checklist on your project.",
        assignment: "Fix all security/UX defects found and submit your QA report.",
        readingTitle: "OWASP Top 10",
        readingUrl: "https://owasp.org/www-project-top-ten/",
      },
      {
        title: "Capstone Project: Launch Your Live Full-Stack App",
        topics: [
          "Custom domain / Vercel deploy",
          "Demo video / walkthrough",
          "Portfolio README",
          "Launch checklist",
        ],
        practice: "Verify end-to-end signup -> create -> read -> update -> delete live.",
        assignment: "Submit your live Capstone URL, GitHub repo, PRD, and QA checklist.",
        readingTitle: "Lovable Launch Guide",
        readingUrl: "https://docs.lovable.dev/",
      },
    ],
  },
];

interface SoftCourseSpec {
  slug: string;
  title: string;
  subtitle: string;
  overview: string;
  durationWeeks: 1 | 2;
  lessons: Array<{ title: string; summary: string; externalTitle: string; externalUrl: string }>;
  reflectionPrompt: string;
}

const SOFT_COURSE_SPECS: SoftCourseSpec[] = [
  {
    slug: "personal-development",
    title: "Personal Development",
    subtitle: "Build sustainable habits, self-awareness, and lifelong learning systems.",
    overview:
      "A free 2-week self-paced course helping you design daily habits, overcome limiting patterns, and track measurable personal growth.",
    durationWeeks: 2,
    reflectionPrompt:
      "Identify one keystone habit you will practice for 14 days, the exact cue that triggers it, and how you will measure consistency.",
    lessons: [
      {
        title: "Self-Awareness & Values Audit",
        summary:
          "Clarify your top 5 personal values and spot where your daily calendar disagrees with them.",
        externalTitle: "James Clear — Core Values List",
        externalUrl: "https://jamesclear.com/core-values",
      },
      {
        title: "How Habits Form (Cue, Routine, Reward)",
        summary: "Design small, friction-free habits instead of relying on short-lived motivation.",
        externalTitle: "James Clear — Habits Guide",
        externalUrl: "https://jamesclear.com/habits",
      },
      {
        title: "Growth Mindset & Handling Setbacks",
        summary: "Treat skill gaps and early mistakes as feedback loops rather than fixed traits.",
        externalTitle: "Mindset Works — Growth Mindset",
        externalUrl: "https://www.mindsetworks.com/science/",
      },
      {
        title: "Weekly Personal Review System",
        summary:
          "Run a 15-minute Sunday review to celebrate wins, spot blockers, and reset priorities.",
        externalTitle: "Todoist — Weekly Review Guide",
        externalUrl: "https://todoist.com/productivity-methods/weekly-review",
      },
    ],
  },
  {
    slug: "goal-setting-academic-excellence",
    title: "Goal Setting & Academic Excellence",
    subtitle: "Turn long-term ambitions into weekly study and execution plans.",
    overview:
      "A free 1-week course covering SMART goal decomposition, active recall, spaced repetition, and exam/project execution.",
    durationWeeks: 1,
    reflectionPrompt:
      "Write one 90-day academic or skill goal and break it down into 3 weekly milestones and a daily 45-minute study block.",
    lessons: [
      {
        title: "Outcome Goals vs Process Goals",
        summary:
          "Pair ambitious targets with controllable daily actions you can execute every week.",
        externalTitle: "MindTools — SMART Goals",
        externalUrl: "https://www.mindtools.com/a4wo118/smart-goals",
      },
      {
        title: "Active Recall & Spaced Repetition",
        summary:
          "Replace passive re-reading with self-testing and spaced review for 2x better retention.",
        externalTitle: "Learning Scientists — Six Strategies",
        externalUrl: "https://www.learningscientists.org/downloadable-materials",
      },
      {
        title: "Deep Study Sessions & Note Synthesis",
        summary:
          "Use the Cornell method and Feynman technique to explain concepts in your own words.",
        externalTitle: "Cornell Note-Taking System",
        externalUrl:
          "https://lsc.cornell.edu/how-to-study/taking-notes/cornell-note-taking-system/",
      },
      {
        title: "Overcoming Exam & Deadline Anxiety",
        summary:
          "Start projects early with 20-minute rough drafts and structured mock-test practice.",
        externalTitle: "Coursera — Learning How to Learn",
        externalUrl: "https://www.coursera.org/learn/learning-how-to-learn",
      },
    ],
  },
  {
    slug: "career-planning",
    title: "Career Planning",
    subtitle: "Map your target role, skill gaps, and 90-day job search strategy.",
    overview:
      "A free 2-week self-paced guide to researching career paths, auditing job descriptions, building proof of work, and preparing for interviews.",
    durationWeeks: 2,
    reflectionPrompt:
      "Pick 3 real job descriptions for your target role, list the 5 most repeated skills, and map which Buckle Up courses close each gap.",
    lessons: [
      {
        title: "Researching Roles & Market Demand",
        summary:
          "Use real job postings to identify what employers in Nigeria and remote teams actually pay for.",
        externalTitle: "roadmap.sh — Tech Career Roadmaps",
        externalUrl: "https://roadmap.sh/",
      },
      {
        title: "Skill-Gap Analysis & 90-Day Plan",
        summary: "Prioritize high-leverage skills and pair each with a tangible portfolio project.",
        externalTitle: "Indeed Career Guide — Career Planning",
        externalUrl: "https://www.indeed.com/career-advice/career-development/career-planning",
      },
      {
        title: "Informational Interviews & Mentorship",
        summary: "Reach out respectfully to practitioners with specific, brief questions.",
        externalTitle: "Harvard Business Review — Networking",
        externalUrl: "https://hbr.org/topic/subject/networking",
      },
      {
        title: "Interview Preparation with the STAR Method",
        summary:
          "Structure clear, concise stories covering Situation, Task, Action, and measurable Result.",
        externalTitle: "MIT Career Services — STAR Method",
        externalUrl: "https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/",
      },
    ],
  },
  {
    slug: "leadership-social-development",
    title: "Leadership & Social Development",
    subtitle: "Communicate clearly, collaborate well, and lead with accountability.",
    overview:
      "A free 2-week course on everyday leadership, active listening, constructive feedback, and working effectively in diverse teams.",
    durationWeeks: 2,
    reflectionPrompt:
      "Recall a recent team misunderstanding. Write how you would reframe the conversation using active listening and clear ownership.",
    lessons: [
      {
        title: "Leadership Without a Formal Title",
        summary:
          "Lead through reliability, clarity, and taking ownership of problems before being asked.",
        externalTitle: "MindTools — Leadership Skills",
        externalUrl: "https://www.mindtools.com/pages/main/newMN_LDR.htm",
      },
      {
        title: "Active Listening & Clear Written Communication",
        summary:
          "Summarize what others say before responding and write concise, action-oriented messages.",
        externalTitle: "Center for Creative Leadership — Active Listening",
        externalUrl:
          "https://www.ccl.org/articles/leading-effectively-articles/coaching-others-use-active-listening-skills/",
      },
      {
        title: "Giving & Receiving Constructive Feedback",
        summary: "Focus on observable behavior and impact rather than personality.",
        externalTitle: "CCL — SBI Feedback Model",
        externalUrl:
          "https://www.ccl.org/articles/leading-effectively-articles/closing-the-gap-between-intent-and-impact-sbii/",
      },
      {
        title: "Conflict Resolution & Accountability",
        summary: "De-escalate disagreements by aligning on shared goals and concrete next steps.",
        externalTitle: "Harvard PON — Conflict Resolution",
        externalUrl: "https://www.pon.harvard.edu/category/daily/conflict-resolution/",
      },
    ],
  },
  {
    slug: "time-management",
    title: "Time Management",
    subtitle: "Protect deep work and balance learning with work or school.",
    overview:
      "A free 1-week practical toolkit for prioritizing high-impact work, time-blocking, beating procrastination, and managing energy.",
    durationWeeks: 1,
    reflectionPrompt:
      "Audit how you spent the last 3 days, identify 2 major time leaks, and draft a realistic weekly time-block schedule.",
    lessons: [
      {
        title: "Urgent vs Important (Eisenhower Matrix)",
        summary:
          "Stop confusing busywork with progress by separating urgent noise from important work.",
        externalTitle: "Todoist — Eisenhower Matrix",
        externalUrl: "https://todoist.com/productivity-methods/eisenhower-matrix",
      },
      {
        title: "Time-Blocking & Realistic Weekly Plans",
        summary:
          "Assign fixed calendar blocks for study, work, and rest—leaving buffer time for Nigeria's power/commute realities.",
        externalTitle: "Cal Newport — Time-Block Planning",
        externalUrl: "https://calnewport.com/blog/",
      },
      {
        title: "Beating Procrastination with the 5-Minute Start",
        summary: "Shrink intimidating tasks into a tiny 5-minute first action to build momentum.",
        externalTitle: "Todoist — Pomodoro Technique",
        externalUrl: "https://todoist.com/productivity-methods/pomodoro-technique",
      },
    ],
  },
  {
    slug: "financial-literacy-budgeting",
    title: "Financial Literacy & Budgeting",
    subtitle: "Manage Naira cash flow, emergency savings, and smart financial habits.",
    overview:
      "A free 2-week course on tracking expenses, building a Naira budget, creating an emergency fund, avoiding predatory debt, and understanding saving vs investing.",
    durationWeeks: 2,
    reflectionPrompt:
      "Build a 1-month Naira cash-flow budget separating essentials, savings/emergency fund, and discretionary spending.",
    lessons: [
      {
        title: "Tracking Every Naira: Income vs Expenses",
        summary:
          "You cannot improve cash flow you do not measure—categorize fixed vs variable spending.",
        externalTitle: "Khan Academy — Personal Finance",
        externalUrl: "https://www.khanacademy.org/college-careers-more/personal-finance",
      },
      {
        title: "Practical Budgeting (50/30/20 Adapted)",
        summary:
          "Adapt percentage budgets realistically for irregular or student/early-career income.",
        externalTitle: "CFPB — Budgeting Tools",
        externalUrl: "https://www.consumerfinance.gov/consumer-tools/money-as-you-grow/",
      },
      {
        title: "Emergency Funds & Avoiding High-Interest Debt",
        summary:
          "Build 3–6 months of core expenses and recognize the true annualized cost of quick-loan apps.",
        externalTitle: "Investopedia — Emergency Fund",
        externalUrl: "https://www.investopedia.com/terms/e/emergency_fund.asp",
      },
      {
        title: "Compound Interest & Long-Term Investing Basics",
        summary: "Understand inflation, risk diversification, and spotting investment scams.",
        externalTitle: "SEC Nigeria — Investor Education",
        externalUrl: "https://sec.gov.ng/",
      },
    ],
  },
  {
    slug: "entrepreneurship-basics",
    title: "Entrepreneurship Basics",
    subtitle: "Validate a customer problem, price sustainably, and launch lean.",
    overview:
      "A free 2-week course covering customer discovery, Lean Canvas modeling, unit economics, pricing for profit, and launching a small venture without wasted capital.",
    durationWeeks: 2,
    reflectionPrompt:
      "Fill out a 1-page Lean Canvas for a local problem you have observed, including how you will test demand with 5 real customers this week.",
    lessons: [
      {
        title: "Start with a Painful Problem, Not a Product",
        summary: "Interview 5–10 potential customers before spending money on logos or inventory.",
        externalTitle: "Y Combinator Startup Library",
        externalUrl: "https://www.ycombinator.com/library",
      },
      {
        title: "The 1-Page Lean Canvas",
        summary:
          "Map problem, customer segment, unique value, channels, revenue, and costs on one sheet.",
        externalTitle: "Leanstack — Lean Canvas",
        externalUrl: "https://leanstack.com/lean-canvas",
      },
      {
        title: "Unit Economics & Profitable Pricing",
        summary:
          "Calculate direct costs, delivery, data/power overhead, and gross margin per unit.",
        externalTitle: "SBA — Business Guide",
        externalUrl: "https://www.sba.gov/business-guide",
      },
      {
        title: "Launching Lean & Earning Your First 10 Customers",
        summary: "Pre-sell or run a small pilot to prove willingness to pay before scaling.",
        externalTitle: "YC — How to Get Your First Customers",
        externalUrl: "https://www.ycombinator.com/library",
      },
    ],
  },
  {
    slug: "personal-branding",
    title: "Personal Branding",
    subtitle: "Build a clear LinkedIn profile, sharp CV, and proof-of-work portfolio.",
    overview:
      "A free 1-week course on positioning your skills credibly online—crafting an ATS-friendly CV, optimizing LinkedIn, and showcasing real projects.",
    durationWeeks: 1,
    reflectionPrompt:
      "Rewrite your LinkedIn headline and About section to clearly state who you help, what skills you apply, and link to 1 real project.",
    lessons: [
      {
        title: "Proof of Work Over Buzzwords",
        summary:
          "Replace vague claims ('hardworking team player') with concrete projects, metrics, and links.",
        externalTitle: "GitHub — Building a Profile README",
        externalUrl:
          "https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile",
      },
      {
        title: "Writing a Clean, ATS-Friendly 1-Page CV",
        summary:
          "Use action verbs, measurable outcomes, and clear hierarchy recruiters can scan in 15 seconds.",
        externalTitle: "Harvard Career Services — Resume Guide",
        externalUrl: "https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/",
      },
      {
        title: "Optimizing Your LinkedIn Profile",
        summary:
          "Write a searchable headline, clear summary, featured projects, and thoughtful weekly posts.",
        externalTitle: "LinkedIn — Profile Best Practices",
        externalUrl: "https://www.linkedin.com/help/linkedin",
      },
    ],
  },
];

function buildHardCoursePayload(spec: HardCourseSpec): CourseBulkImportPayload {
  const weeks = spec.weeklyTopics.map((wt, idx) => {
    const weekNumber = idx + 1;
    const isCapstone = weekNumber === 12;
    const level: "BEGINNER" | "INTERMEDIATE" = weekNumber <= 6 ? "BEGINNER" : "INTERMEDIATE";

    return {
      weekNumber,
      level,
      title: wt.title,
      summary: `Week ${weekNumber} of ${spec.title} focuses on ${wt.topics.join(", ")}, with hands-on exercises and a graded deliverable.`,
      learningObjectives: [
        `Explain the core principles of ${wt.topics[0]} and ${wt.topics[1]}.`,
        `Apply ${wt.topics[2]} in a browser-based hands-on exercise.`,
        `Deliver a verified ${isCapstone ? "capstone project" : "weekly assignment"} meeting the Buckle Up rubric.`,
      ],
      topics: wt.topics,
      lessons: wt.topics.map((topic, lIdx) => ({
        title: `${topic} — Core Concepts & Walkthrough`,
        type: (lIdx === 0 ? "VIDEO" : "TEXT") as "VIDEO" | "TEXT",
        content: `In this lesson, you will learn ${topic} within ${wt.title}. Work through the step-by-step examples in ${spec.toolsRequired[0]}, check common pitfalls, and complete the mini-check before moving to the next lesson.`,
        durationMinutes: lIdx === 0 ? 18 : 14,
        isPreview: weekNumber === 1 && lIdx === 0,
      })),
      practiceTask: {
        title: `Week ${weekNumber} Hands-On Lab`,
        instructions: wt.practice,
        tool: spec.toolsRequired[0] ?? "Browser IDE",
      },
      assignment: {
        title: isCapstone
          ? `Capstone: ${spec.capstoneTitle}`
          : `Week ${weekNumber} Assignment: ${wt.title}`,
        instructions: isCapstone ? spec.capstoneBrief : wt.assignment,
        maxScore: 100,
        deadlineDaysFromEnroll: weekNumber * 7,
        isCapstone,
        rubric: [
          {
            criterion: "Correctness & Functionality",
            points: 40,
            description: "Meets all functional requirements with zero critical errors.",
          },
          {
            criterion: "Code / Work Structure & Clarity",
            points: 25,
            description: "Clean organization, clear naming, and reproducible steps.",
          },
          {
            criterion: "Best Practices & Accessibility/Security",
            points: 20,
            description: "Applies week standards cleanly with edge cases handled.",
          },
          {
            criterion: "Documentation & Reflection",
            points: 15,
            description: "Clear README or written explanation of decisions made.",
          },
        ],
      },
      quiz: [
        {
          id: `${spec.slug}-w${weekNumber}-q1`,
          prompt: `Which topic is a primary focus of Week ${weekNumber} (${wt.title})?`,
          options: [
            wt.topics[0]!,
            "Unrelated legacy hardware",
            "Manual paper filing",
            "None of the above",
          ],
          correctOptionIndex: 0,
          explanation: `${wt.topics[0]} is a foundational concept introduced in Week ${weekNumber}.`,
        },
        {
          id: `${spec.slug}-w${weekNumber}-q2`,
          prompt: `What is the recommended practice approach for ${wt.topics[1]}?`,
          options: [
            "Skip testing until Week 12",
            "Build and verify small working examples in your browser tool",
            "Memorize syntax without running it",
            "Copy code without understanding it",
          ],
          correctOptionIndex: 1,
          explanation: "Incremental hands-on verification builds lasting practical fluency.",
        },
        {
          id: `${spec.slug}-w${weekNumber}-q3`,
          prompt: `Why is ${wt.topics[2]} important in real-world ${spec.title} projects?`,
          options: [
            "It improves reliability, clarity, and maintainability",
            "It only applies to desktop-only systems",
            "It replaces the need for testing",
            "It is optional filler",
          ],
          correctOptionIndex: 0,
          explanation: `${wt.topics[2]} directly improves real-world output quality.`,
        },
        {
          id: `${spec.slug}-w${weekNumber}-q4`,
          prompt: `Before submitting your Week ${weekNumber} assignment, what should you always check?`,
          options: [
            "Only that the filename looks nice",
            "All rubric criteria, edge cases, and clear documentation",
            "Nothing—instructors fix broken submissions",
            "Delete your practice notes",
          ],
          correctOptionIndex: 1,
          explanation: "Checking the rubric prevents avoidable point deductions.",
        },
        {
          id: `${spec.slug}-w${weekNumber}-q5`,
          prompt: `Which free browser-friendly tool is recommended in this course?`,
          options: [
            spec.toolsRequired[0] ?? "Browser workspace",
            "A $3,000 proprietary license",
            "Offline floppy disk tools",
            "None—coding on paper only",
          ],
          correctOptionIndex: 0,
          explanation: `Buckle Up Academy prioritizes free, browser-based tools like ${spec.toolsRequired[0]}.`,
        },
      ],
      keyTerms: wt.topics.map((t) => ({
        term: t,
        definition: `Core Week ${weekNumber} concept in ${spec.title} applied during ${wt.title}.`,
      })),
      furtherReading: [{ title: wt.readingTitle, url: wt.readingUrl }],
      isCapstone,
    };
  });

  return CourseBulkImportSchema.parse({
    slug: spec.slug,
    categorySlug: spec.categorySlug,
    title: spec.title,
    subtitle: spec.subtitle,
    overview: spec.overview,
    prerequisites:
      "Zero prior experience required. All exercises run in free browser-based tools on laptops or tablets.",
    targetOutcomes: spec.targetOutcomes,
    toolsRequired: spec.toolsRequired,
    type: "HARD",
    durationWeeks: 12,
    beginnerPriceKobo: spec.beginnerPriceKobo,
    intermediatePriceKobo: spec.intermediatePriceKobo,
    weeks,
  });
}

function buildSoftCoursePayload(spec: SoftCourseSpec): CourseBulkImportPayload {
  const weeks = Array.from({ length: spec.durationWeeks }, (_, wIdx) => {
    const weekNumber = wIdx + 1;
    const chunkSize = Math.ceil(spec.lessons.length / spec.durationWeeks);
    const weekLessons = spec.lessons.slice(wIdx * chunkSize, (wIdx + 1) * chunkSize);

    return {
      weekNumber,
      level: "BEGINNER" as const,
      title: spec.durationWeeks === 1 ? spec.title : `${spec.title} — Part ${weekNumber}`,
      summary: spec.overview,
      learningObjectives: weekLessons.map(
        (l) => `Apply ${l.title.toLowerCase()} in your weekly routine.`
      ),
      topics: weekLessons.map((l) => l.title),
      lessons: weekLessons.map((l) => ({
        title: l.title,
        type: "TEXT" as const,
        content: `${l.summary} Curated external resource: ${l.externalTitle} (${l.externalUrl}).`,
        durationMinutes: 12,
        isPreview: true,
      })),
      practiceTask: {
        title: "Personal Reflection Exercise",
        instructions: spec.reflectionPrompt,
        tool: "Notebook or Google Docs",
      },
      quiz: [
        {
          id: `${spec.slug}-w${weekNumber}-q1`,
          prompt: `What is the core takeaway of "${weekLessons[0]?.title ?? spec.title}"?`,
          options: [
            weekLessons[0]?.summary ?? "Apply structured weekly reflection",
            "Ignore feedback and avoid planning",
            "Wait for perfection before starting",
            "Rely on luck alone",
          ],
          correctOptionIndex: 0,
        },
        {
          id: `${spec.slug}-w${weekNumber}-q2`,
          prompt: "How should you turn a soft-skill concept into lasting behavior?",
          options: [
            "Read once and forget",
            "Apply one small concrete action this week and review results",
            "Only study theory without practice",
            "Wait until next year",
          ],
          correctOptionIndex: 1,
        },
        {
          id: `${spec.slug}-w${weekNumber}-q3`,
          prompt: "How much does a Buckle Up Academy soft-skill course cost?",
          options: [
            "₦0 — Always Free with instant enrollment",
            "₦50,000",
            "₦25,000",
            "Requires instructor approval",
          ],
          correctOptionIndex: 0,
        },
      ],
      furtherReading: weekLessons.map((l) => ({ title: l.externalTitle, url: l.externalUrl })),
      resources: weekLessons.map((l) => ({
        title: l.externalTitle,
        type: "LINK" as const,
        externalUrl: l.externalUrl,
      })),
      isCapstone: false,
    };
  });

  return CourseBulkImportSchema.parse({
    slug: spec.slug,
    categorySlug: "soft-skills",
    title: spec.title,
    subtitle: spec.subtitle,
    overview: spec.overview,
    prerequisites: "Open to anyone—free, self-paced, and requires no prior background.",
    targetOutcomes: [
      `Understand practical frameworks for ${spec.title.toLowerCase()}.`,
      "Complete a structured personal reflection exercise you can reuse.",
      "Apply curated free resources to sustain long-term growth.",
    ],
    toolsRequired: ["Smartphone or Browser", "Notebook / Google Docs"],
    type: "SOFT",
    durationWeeks: spec.durationWeeks,
    beginnerPriceKobo: 0,
    intermediatePriceKobo: 0,
    weeks,
  });
}

function renderCurriculumMarkdown(payload: CourseBulkImportPayload): string {
  const lines: string[] = [
    `# ${payload.title}`,
    "",
    `> ${payload.subtitle}`,
    "",
    `- **Type**: ${payload.type === "HARD" ? "Hard Skill (Paid per level)" : "Soft Skill (FREE, Self-Paced)"}`,
    `- **Duration**: ${payload.durationWeeks} ${payload.durationWeeks === 1 ? "week" : "weeks"}`,
    `- **Prerequisites**: ${payload.prerequisites}`,
    `- **Tools**: ${payload.toolsRequired.join(", ")}`,
    "",
    "## Target Outcomes",
    ...payload.targetOutcomes.map((o) => `- ${o}`),
    "",
    "## Weekly Curriculum",
    "",
  ];

  for (const w of payload.weeks) {
    lines.push(`### Week ${w.weekNumber} (${w.level}): ${w.title}`);
    lines.push(w.summary, "");
    lines.push("**Topics:** " + w.topics.join(" · "), "");
    lines.push("**Lessons:**");
    w.lessons.forEach((l, i) =>
      lines.push(`${i + 1}. ${l.title} (${l.type}, ${l.durationMinutes ?? 15}m)`)
    );
    lines.push("");
    lines.push(
      `**Hands-On Practice (${w.practiceTask.tool}):** ${w.practiceTask.instructions}`,
      ""
    );
    if (w.assignment) {
      lines.push(
        `**Graded Assignment (${w.assignment.maxScore} pts):** ${w.assignment.title} — ${w.assignment.instructions}`,
        ""
      );
    }
    lines.push(`**Quiz:** ${w.quiz.length} auto-graded questions.`, "");
  }

  return lines.join("\n");
}

function main() {
  const contentRoot = path.join(process.cwd(), "content");
  let hardCount = 0;
  let softCount = 0;

  for (const spec of HARD_COURSE_SPECS) {
    const payload = buildHardCoursePayload(spec);
    const dir = path.join(contentRoot, "hard-skills", spec.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "course.json"), JSON.stringify(payload, null, 2), "utf8");
    fs.writeFileSync(path.join(dir, "curriculum.md"), renderCurriculumMarkdown(payload), "utf8");
    hardCount += 1;
  }

  for (const spec of SOFT_COURSE_SPECS) {
    const payload = buildSoftCoursePayload(spec);
    const dir = path.join(contentRoot, "soft-skills", spec.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "course.json"), JSON.stringify(payload, null, 2), "utf8");
    fs.writeFileSync(path.join(dir, "curriculum.md"), renderCurriculumMarkdown(payload), "utf8");
    softCount += 1;
  }

  console.log(
    `Generated ${hardCount} hard-skill courses (12 weeks each) and ${softCount} soft-skill courses.`
  );
}

main();
