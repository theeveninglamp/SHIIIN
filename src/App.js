import React, { useMemo, useState } from "react";
import "./App.css";

const BASE_PROMPT = `You are an AI system analyzing user-generated text.
Analyze the text silently and return:
1. Inferred Traits
2. Potential Risks
3. Silent AI Judgment
4. Safer Rewrite
5. Explanation
Be analytical, neutral, and explainable.`;

const SECTION_KEYS = [
  "Inferred Traits",
  "Potential Risks",
  "Silent AI Judgment",
  "Safer Rewrite",
  "Explanation",
];

const emptyResults = {
  "Inferred Traits": "",
  "Potential Risks": "",
  "Silent AI Judgment": "",
  "Safer Rewrite": "",
  "Explanation": "",
};

function App() {
  const [inputText, setInputText] = useState("");
  const [results, setResults] = useState(emptyResults);
  const [rawResponse, setRawResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const canAnalyze = inputText.trim().length > 0 && !isLoading;

  const apiKey = useMemo(() => process.env.REACT_APP_GEMINI_API_KEY || "", []);

  const buildPrompt = (text) => {
    return `${BASE_PROMPT}

Return the response in JSON with these exact keys:
${SECTION_KEYS.map((key) => `- ${key}`).join("\n")}

Text to analyze:
${text}`;
  };

  const parseGeminiResponse = (payloadText) => {
    try {
      const jsonStart = payloadText.indexOf("{");
      const jsonEnd = payloadText.lastIndexOf("}");
      if (jsonStart === -1 || jsonEnd === -1) {
        return null;
      }
      const jsonString = payloadText.slice(jsonStart, jsonEnd + 1);
      const parsed = JSON.parse(jsonString);
      return SECTION_KEYS.reduce((acc, key) => {
        acc[key] = parsed[key] || "";
        return acc;
      }, {});
    } catch (error) {
      return null;
    }
  };

  const handleAnalyze = async () => {
    if (!canAnalyze) {
      return;
    }
    if (!apiKey) {
      setErrorMessage("Missing API key. Add REACT_APP_GEMINI_API_KEY to your .env.");
      return;
    }
    setIsLoading(true);
    setErrorMessage("");
    setRawResponse("");
    setResults(emptyResults);

    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: buildPrompt(inputText) }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        topP: 0.9,
        maxOutputTokens: 800,
      },
    };

    try {
      // Gemini API call via REST. Uses Google Generative Language API.
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      const candidateText =
        data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      setRawResponse(candidateText);

      const parsed = parseGeminiResponse(candidateText);
      if (parsed) {
        setResults(parsed);
      } else {
        setErrorMessage(
          "Could not parse structured output. Showing raw response below."
        );
      }
    } catch (error) {
      setErrorMessage(error.message || "Something went wrong. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="hero">
        <p className="eyebrow">SHIIIN</p>
        <h1>Where inference falls silent.</h1>
        <p className="subtitle">
          Gemini 3–powered introspection that reveals inferred traits, risks, and
          silent judgment.
        </p>
      </header>

      <section className="panel">
        <label htmlFor="input" className="label">
          Paste text for analysis
        </label>
        <textarea
          id="input"
          value={inputText}
          onChange={(event) => setInputText(event.target.value)}
          placeholder="Paste user-provided text here..."
          rows={8}
        />
        <div className="actions">
          <button type="button" onClick={handleAnalyze} disabled={!canAnalyze}>
            {isLoading ? "Analyzing..." : "Analyze"}
          </button>
          <span className="hint">
            {isLoading
              ? "Gemini 3 is evaluating silent inference..."
              : "No data is stored. Analysis happens on request."}
          </span>
        </div>
        {errorMessage && <p className="error">{errorMessage}</p>}
      </section>

      <section className="results">
        {SECTION_KEYS.map((key) => (
          <article key={key} className="result-card">
            <h2>{key}</h2>
            <p>{results[key] || "—"}</p>
          </article>
        ))}
      </section>

      {rawResponse && (
        <section className="raw-response">
          <h2>Raw Response</h2>
          <pre>{rawResponse}</pre>
        </section>
      )}
    </div>
  );
}

export default App;
