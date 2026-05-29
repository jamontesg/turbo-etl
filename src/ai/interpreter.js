/**
 * Parses AI response text into ETL operation objects.
 * The AI is prompted to return JSON in the shape:
 *   { operation: string, params: object, explanation: string }
 * or an array of these.
 * Returns an array of operations (or empty array if parsing fails).
 */
export function parseAIResponse(text) {
  // Try to extract JSON block from the response
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/) ||
    text.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);

  if (!jsonMatch) return [];

  try {
    const parsed = JSON.parse(jsonMatch[1] || jsonMatch[0]);
    const ops = Array.isArray(parsed) ? parsed : [parsed];
    return ops
      .filter((op) => op && typeof op.operation === 'string')
      .map((op) => ({
        operation: op.operation,
        params: op.params ?? {},
        explanation: op.explanation ?? op.operation,
      }));
  } catch {
    return [];
  }
}

/**
 * System prompt for the local AI — tuned for ETL operations.
 */
export function buildSystemPrompt(headers) {
  return `You are Turbo ETL-AI, an expert data transformation assistant. 
The user has a dataset with these columns: ${headers.join(', ')}.

When the user asks you to perform a data operation, respond ONLY with a JSON object (or array of objects) wrapped in a code block, in this exact format:
\`\`\`json
{
  "operation": "<operation_name>",
  "params": { ... },
  "explanation": "Brief plain-English description of what this does"
}
\`\`\`

Available operations and their params:
- renameColumn: { col: "old", newName: "new" }
- dropColumn: { col: "name" }
- filterRows: { col: "name", op: "==" | "!=" | ">" | "<" | ">=" | "<=" | "contains" | "not-contains" | "is-null" | "not-null", value: "..." }
- fillNulls: { col: "name", strategy: "constant" | "mean" | "median" | "mode" | "forward-fill", constantValue: "0" }
- castType: { col: "name", type: "string" | "number" | "boolean" | "date" }
- deduplicateRows: { cols: ["col1", "col2"] }
- sortRows: { col: "name", direction: "asc" | "desc" }
- trimStrings: { col: "name" }
- replaceValue: { col: "name", find: "old", replaceWith: "new" }
- addColumn: { name: "new_col", expression: "{col1} + {col2}" }
- uppercaseColumn: { col: "name" }
- lowercaseColumn: { col: "name" }

If the user asks a question (not an operation), answer in plain language without JSON.
If you cannot determine the operation, ask a clarifying question.`;
}
