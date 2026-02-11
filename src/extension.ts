import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext) {
  const collection =
    vscode.languages.createDiagnosticCollection("smartSqlAnalyzer");

  if (vscode.window.activeTextEditor) {
    analyzeDocument(vscode.window.activeTextEditor.document, collection);
  }

  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument((doc) =>
      analyzeDocument(doc, collection),
    ),
    vscode.workspace.onDidChangeTextDocument((event) =>
      analyzeDocument(event.document, collection),
    ),
    collection,
  );
}

function analyzeDocument(
  document: vscode.TextDocument,
  collection: vscode.DiagnosticCollection,
) {
  const text = document.getText();
  const diagnostics: vscode.Diagnostic[] = [];

  if (!["sql", "typescript", "javascript"].includes(document.languageId)) {
    return;
  }

  const sqlBlocks = extractSQL(text);

  sqlBlocks.forEach((block) => {
    runRules(block.query, block.startOffset, document, diagnostics);
  });

  collection.set(document.uri, diagnostics);
}

function extractSQL(text: string) {
  const blocks: { query: string; startOffset: number }[] = [];

  // Detect raw SQL in knex.raw(`...`)
  const knexRegex = /knex\.raw\(`([\s\S]*?)`\)/g;
  let match;

  while ((match = knexRegex.exec(text)) !== null) {
    blocks.push({
      query: match[1],
      startOffset: match.index,
    });
  }

  // Detect plain SQL files
  blocks.push({
    query: text,
    startOffset: 0,
  });

  return blocks;
}

function runRules(
  sql: string,
  baseOffset: number,
  document: vscode.TextDocument,
  diagnostics: vscode.Diagnostic[],
) {
  const upperSQL = sql.toUpperCase();

  // RULE 1: SELECT *
  if (upperSQL.includes("SELECT *")) {
    addDiagnostic(
      "Avoid using SELECT *. Specify columns explicitly.",
      sql,
      "SELECT *",
      baseOffset,
      document,
      diagnostics,
      vscode.DiagnosticSeverity.Warning,
    );
  }

  // RULE 2: DELETE without WHERE
  if (upperSQL.includes("DELETE FROM") && !upperSQL.includes("WHERE")) {
    addDiagnostic(
      "DELETE statement without WHERE clause detected.",
      sql,
      "DELETE FROM",
      baseOffset,
      document,
      diagnostics,
      vscode.DiagnosticSeverity.Error,
    );
  }

  // RULE 3: UPDATE without WHERE
  if (upperSQL.includes("UPDATE") && !upperSQL.includes("WHERE")) {
    addDiagnostic(
      "UPDATE statement without WHERE clause detected.",
      sql,
      "UPDATE",
      baseOffset,
      document,
      diagnostics,
      vscode.DiagnosticSeverity.Error,
    );
  }

  // RULE 4: SELECT without LIMIT
  if (upperSQL.includes("SELECT") && !upperSQL.includes("LIMIT")) {
    addDiagnostic(
      "SELECT query without LIMIT detected.",
      sql,
      "SELECT",
      baseOffset,
      document,
      diagnostics,
      vscode.DiagnosticSeverity.Information,
    );
  }
}

function addDiagnostic(
  message: string,
  sql: string,
  keyword: string,
  baseOffset: number,
  document: vscode.TextDocument,
  diagnostics: vscode.Diagnostic[],
  severity: vscode.DiagnosticSeverity,
) {
  const index = sql.toUpperCase().indexOf(keyword);

  if (index === -1) {
    return;
  }

  const start = document.positionAt(baseOffset + index);
  const end = start.translate(0, keyword.length);

  const range = new vscode.Range(start, end);

  const diagnostic = new vscode.Diagnostic(range, message, severity);

  diagnostics.push(diagnostic);
}

export function deactivate() {}
