import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const { pipeline } = await request.json();
  if (!pipeline) return Response.json({ error: "Pipeline description required" }, { status: 400 });

  const systemPrompt = `You are an expert data engineer. Return ONLY valid JSON: {
  "documentMetadata": {"title": "string", "version": "string", "lastUpdated": "string", "owner": "string", "status": "draft|review|approved"},
  "overview": {"description": "string", "purpose": "string", "frequency": "string", "estimatedRuntime": "string", "dataLatency": "string"},
  "architecture": {"source": {"system": "string", "type": "string", "connection": "string"}, "destination": {"system": "string", "type": "string", "connection": "string"}, "processingLayer": "string"},
  "stages": [{"name": "string", "order": number, "description": "string", "transformations": ["t1", "t2"], "dataQualityChecks": ["check1"], "expectedOutput": "string", "failureHandling": "string"}],
  "dataDictionary": [{"column": "string", "sourceColumn": "string", "dataType": "string", "nullable": boolean, "description": "string", "transformation": "string", "example": "string"}],
  "dataQualityRules": [{"rule": "string", "type": "string", "severity": "error|warning|info", "query": "string", "threshold": "string"}],
  "schedule": {"cronExpression": "string", "timezone": "string", "dependencies": ["d1"], "alerts": [{"type": "string", "channel": "string", "threshold": "string"}]},
  "security": {"encryption": "string", "accessControl": ["a1"], "sensitiveFields": ["f1"]},
  "errorHandling": {"retryPolicy": "string", "deadLetterQueue": "string", "notificationProcess": "string"},
  "monitoring": {"metrics": ["m1", "m2"], "dashboards": ["d1"], "slo": "string"}
}`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: `Document this ETL pipeline:\n\n${pipeline}` },
  ];

  const apiKey = process.env.OPENAI_API_KEY;
  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: "deepseek-chat", messages, temperature: 0.2 }),
  });

  if (!response.ok) return Response.json({ error: await response.text() }, { status: response.status });
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content ?? "";
  try {
    return Response.json(JSON.parse(content));
  } catch {
    return Response.json({ raw: content });
  }
}
