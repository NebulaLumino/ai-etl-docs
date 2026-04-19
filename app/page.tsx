"use client";
import { useState } from "react";

export default function EtlDocsPage() {
  const [pipeline, setPipeline] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!pipeline.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pipeline }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">⚙️</span>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              AI ETL Pipeline Documentation Writer
            </h1>
          </div>
          <p className="text-gray-400 text-sm">
            Describe your ETL pipeline and get comprehensive documentation including architecture, stages, data dictionary, and quality rules.
          </p>
        </div>

        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 mb-8">
          <label className="block text-sm font-medium text-gray-300 mb-2">Pipeline Description</label>
          <textarea
            className="w-full h-44 bg-gray-900/80 border border-gray-600 rounded-xl p-4 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            placeholder={`Describe your ETL pipeline:\n\nSource: PostgreSQL orders table\nDestination: Snowflake analytics schema\nTools: Airflow, dbt\nFrequency: Daily at 2am UTC\nTransformations: JOIN orders with customers, aggregate daily sales, calculate MRR...`}
            value={pipeline}
            onChange={(e) => setPipeline(e.target.value)}
          />
          <button
            onClick={generate}
            disabled={loading}
            className="mt-4 px-6 py-3 bg-green-600 hover:bg-green-500 disabled:bg-green-800 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all"
          >
            {loading ? "⏳ Writing Documentation..." : "📝 Generate Documentation"}
          </button>
          {error && <p className="mt-3 text-red-400 text-sm">⚠️ {error}</p>}
        </div>

        {result && (
          <div className="space-y-6">
            {result.documentMetadata && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-green-300">{result.documentMetadata.title}</h2>
                  <p className="text-xs text-gray-500">v{result.documentMetadata.version} · {result.documentMetadata.owner}</p>
                </div>
                <span className="text-xs uppercase px-3 py-1 bg-green-900 text-green-300 rounded-full font-bold">{result.documentMetadata.status}</span>
              </div>
            )}

            {result.overview && (
              <div className="bg-green-950/40 border border-green-800/50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-green-300 mb-2">📋 Overview</h3>
                <p className="text-gray-300 text-sm mb-3">{result.overview.description}</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Frequency", value: result.overview.frequency },
                    { label: "Est. Runtime", value: result.overview.estimatedRuntime },
                    { label: "Data Latency", value: result.overview.dataLatency },
                  ].map((item, i) => (
                    <div key={i} className="bg-gray-900/60 rounded-xl p-3 text-center">
                      <p className="text-xs text-gray-500">{item.label}</p>
                      <p className="text-sm font-semibold text-green-200">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.stages && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-green-300 mb-4">🔄 Pipeline Stages</h3>
                <div className="space-y-3">
                  {result.stages.map((s: any, i: number) => (
                    <div key={i} className="bg-gray-900/60 border border-gray-700 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs bg-green-900 text-green-300 px-2 py-0.5 rounded-full font-bold">{i + 1}</span>
                        <span className="font-semibold text-green-200">{s.name}</span>
                      </div>
                      <p className="text-sm text-gray-400 mb-2">{s.description}</p>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {(s.transformations || []).map((t: string, j: number) => (
                          <span key={j} className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded">{t}</span>
                        ))}
                      </div>
                      {s.failureHandling && <p className="text-xs text-red-400">Failure: {s.failureHandling}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.dataDictionary && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-green-300 mb-4">📖 Data Dictionary</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-500 border-b border-gray-700">
                        {["Column", "Type", "Nullable", "Description", "Transformation"].map(h => (
                          <th key={h} className="text-left py-2 px-3">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.dataDictionary.map((d: any, i: number) => (
                        <tr key={i} className="border-b border-gray-800 hover:bg-gray-700/30">
                          <td className="py-2 px-3 font-mono text-cyan-400">{d.column}</td>
                          <td className="py-2 px-3 text-gray-400">{d.dataType}</td>
                          <td className="py-2 px-3">{d.nullable ? <span className="text-green-400">✓</span> : <span className="text-red-400">✗</span>}</td>
                          <td className="py-2 px-3 text-gray-400">{d.description}</td>
                          <td className="py-2 px-3 text-gray-400 text-xs">{d.transformation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {result.dataQualityRules && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-green-300 mb-4">✅ Data Quality Rules</h3>
                <div className="space-y-2">
                  {result.dataQualityRules.map((r: any, i: number) => (
                    <div key={i} className={`border rounded-xl p-3 flex items-start gap-3 ${r.severity === "error" ? "border-red-800 bg-red-950/20" : r.severity === "warning" ? "border-yellow-800 bg-yellow-950/20" : "border-blue-800 bg-blue-950/20"}`}>
                      <span className={`text-xs uppercase font-bold mt-0.5 ${r.severity === "error" ? "text-red-400" : r.severity === "warning" ? "text-yellow-400" : "text-blue-400"}`}>{r.severity}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-200">{r.rule}</p>
                        <p className="text-xs text-gray-500">{r.type} · Threshold: {r.threshold}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
