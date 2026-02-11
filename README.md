# Smart SQL Analyzer

Smart SQL Analyzer is a VS Code extension that performs real-time SQL linting inside SQL, TypeScript, and JavaScript files.

It helps prevent common production-level SQL mistakes before they reach your database.

---

## 🚀 Features

- Detects `SELECT *`
- Detects `DELETE` without `WHERE`
- Detects `UPDATE` without `WHERE`
- Detects `SELECT` without `LIMIT`
- Detects SQL inside `knex.raw()`

Warnings appear directly in:

- Editor
- Problems Panel

---

## 🧠 Why Use This Extension?

Common SQL mistakes can cause:

- Full table scans
- Accidental mass deletion
- Production outages
- Slow APIs

This extension works like ESLint for SQL queries.

---

## 🛠 Supported Files

- `.sql`
- `.ts`
- `.js`

---

## 📦 Installation

### Local Installation

1. Run:
   ```bash
   vsce package
   ```
