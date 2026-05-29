import { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

interface AnalysisResponse {
  matchScore: number;
  missingSkills: string[];
  improvements: string[];
  rewrittenSummary: string;
  overallFeedback: string;
}

export default function App() {
  const [resume, setResume] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!resume || !jobDescription) {
      setError('Please upload a resume and enter a job description.');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('resume', resume);
    formData.append('jobDescription', jobDescription);

    try {
      const res = await axios.post(`${API_URL}/api/analyze`, formData);
      setResult(res.data);
    } catch (e) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (score: number) =>
      score >= 75 ? 'text-green-400' : score >= 50 ? 'text-yellow-400' : 'text-red-400';

  return (
      <div className="min-h-screen bg-gray-950 text-white p-6">
        <div className="max-w-3xl mx-auto">

          {/* HEADER */}
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-purple-400">ResumeIQ</h1>
            <p className="text-gray-400 mt-2">
              AI-powered resume analysis. Know your match score before you apply.
            </p>
          </div>

          {/* INPUT BOX */}
          <div className="bg-gray-900 rounded-2xl p-6 mb-6 space-y-4">

            {/* FILE UPLOAD */}
            <div>
              <p className="text-sm text-gray-400 mb-2">📄 Upload Resume (PDF)</p>
              <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setResume(e.target.files?.[0] || null)}
                  className="w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white cursor-pointer"
              />
              {resume && (
                  <p className="text-green-400 text-xs mt-1">✓ {resume.name}</p>
              )}
            </div>

            {/* JOB DESCRIPTION */}
            <div>
              <p className="text-sm text-gray-400 mb-2">💼 Paste Job Description</p>
              <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={6}
                  placeholder="Paste the full job description here..."
                  className="w-full bg-gray-800 rounded-xl p-3 text-sm text-gray-200 outline-none border border-gray-700 focus:border-purple-500 resize-none"
              />
            </div>

            {/* ERROR */}
            {error && <p className="text-red-400 text-sm">{error}</p>}

            {/* BUTTON */}
            <button
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-xl py-3 font-semibold"
            >
              {loading ? 'Analyzing with AI...' : '🧠 Analyze My Resume'}
            </button>
          </div>

          {/* RESULT */}
          {result && (
              <div className="space-y-4">

                {/* SCORE */}
                <div className="bg-gray-900 rounded-2xl p-6 text-center">
                  <p className="text-gray-400 mb-1">Match Score</p>

                  <p className={`text-7xl font-bold ${scoreColor(result?.matchScore ?? 0)}`}>
                    {result?.matchScore ?? 0}%
                  </p>

                  <p className="text-gray-400 mt-2 text-sm">
                    {result.overallFeedback}
                  </p>
                </div>

                {/* MISSING SKILLS */}
                <div className="bg-gray-900 rounded-2xl p-6">
                  <h3 className="font-semibold text-red-400 mb-3">
                    ⚠ Missing Skills
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {result.missingSkills.map((skill, i) => (
                        <span
                            key={i}
                            className="bg-red-900/40 text-red-300 px-3 py-1 rounded-full text-sm"
                        >
                    {skill}
                  </span>
                    ))}
                  </div>
                </div>

                {/* IMPROVEMENTS */}
                <div className="bg-gray-900 rounded-2xl p-6">
                  <h3 className="font-semibold text-yellow-400 mb-3">
                    💡 Suggested Improvements
                  </h3>

                  <ul className="space-y-2">
                    {result.improvements.map((imp, i) => (
                        <li key={i} className="text-sm text-gray-300">
                          ✓ {imp}
                        </li>
                    ))}
                  </ul>
                </div>

                {/* SUMMARY */}
                <div className="bg-gray-900 rounded-2xl p-6">
                  <h3 className="font-semibold text-green-400 mb-3">
                    ✨ AI-Rewritten Summary
                  </h3>

                  <p className="text-sm text-gray-300 leading-relaxed">
                    {result.rewrittenSummary}
                  </p>
                </div>

              </div>
          )}

        </div>
      </div>
  );
}