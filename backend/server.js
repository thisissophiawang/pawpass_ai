/**
 * PawPass AI Backend Server
 * Minimal Express server for AI chat endpoint
 */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'PawPass AI Backend is running' });
});

// Flight status endpoint
app.get('/api/flights/status', async (req, res) => {
  try {
    const { flight } = req.query;

    if (!flight) {
      return res.status(400).json({ error: 'Flight number is required' });
    }

    const apiKey = process.env.AVIATIONSTACK_API_KEY;

    if (!apiKey) {
      // Return mock response when no API key configured
      const mockResponse = generateMockFlightStatus(flight);
      return res.json(mockResponse);
    }

    // Call Aviationstack API
    const response = await fetch(`http://api.aviationstack.com/v1/flights?access_key=${apiKey}&flight_iata=${flight}`);

    if (!response.ok) {
      return res.status(404).json({ error: 'Flight not found' });
    }

    const payload = await response.json();
    const items = payload?.data;

    // Parse and return simplified JSON
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(404).json({ error: 'Flight not found' });
    }

    const flightData = items[0];
    res.json({
      flight: flight,
      airline: flightData.airline?.name ?? 'Unknown',
      departure_airport: flightData.departure?.iata ?? flightData.departure?.airport ?? '',
      arrival_airport: flightData.arrival?.iata ?? flightData.arrival?.airport ?? '',
      departure_time: flightData.departure?.estimated ?? flightData.departure?.scheduled ?? '',
      arrival_time: flightData.arrival?.estimated ?? flightData.arrival?.scheduled ?? '',
      status: flightData.flight_status ?? 'unknown',
      delay_minutes: flightData.departure?.delay ?? flightData.arrival?.delay ?? 0,
    });
  } catch (error) {
    console.error('Error fetching flight status:', error);
    res.status(500).json({ error: 'Unable to fetch flight information' });
  }
});

function generateMockFlightStatus(flight) {
  // Generate mock response for testing
  const airlineCode = flight?.substring(0, 2).toUpperCase() || 'AC';
  const mockData = {
    flight: flight,
    airline: airlineCode === 'AC' ? 'Air Canada' : 'Unknown Airline',
    departure_airport: 'YVR',
    arrival_airport: 'PVG',
    departure_time: '14:30',
    arrival_time: '17:45',
    status: 'scheduled',
    delay_minutes: 0,
  };
  return mockData;
}

// Agent Chat endpoint - Task-oriented AI Agent
app.post('/api/agent/chat', async (req, res) => {
  try {
    const { messages, appContext } = req.body;

    const { processAgentRequest } = await import('./agent.js');
    const result = await processAgentRequest({ messages, appContext });

    res.json(result);
  } catch (error) {
    console.error('Agent error:', error);
    res.status(500).json({
      error: 'Failed to process agent request',
      message: 'Please try again later'
    });
  }
});

// Agent Tasks endpoint - Get all active tasks
app.get('/api/agent/tasks', async (req, res) => {
  try {
    const { getAllActiveTasks } = await import('./agent.js');
    const tasks = getAllActiveTasks();
    res.json({ tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Agent Task Stats endpoint
app.get('/api/agent/tasks/stats', async (req, res) => {
  try {
    const { getTaskStats } = await import('./agent.js');
    const stats = getTaskStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching task stats:', error);
    res.status(500).json({ error: 'Failed to fetch task stats' });
  }
});

// AI Chat endpoint (Legacy - kept for backward compatibility)
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { messages, appContext } = req.body;

    // Build system prompt with app context
    const systemPrompt = `You are PawPass AI Copilot, a helpful assistant for people traveling with pets from Canada/US to China.

Current user context:
- Country: ${appContext?.country || 'Not specified'}
- Progress stage: ${appContext?.progressStage || 'Not started'}
- Checklist completion: ${appContext?.checklistCompletion || 0}%
- Departure date: ${appContext?.departureDate || 'Not set'}
- Airline: ${appContext?.airline || 'Not specified'}
- Dog weight: ${appContext?.dogWeight || 'Not specified'}

Response format:
1. Short answer (2-4 lines max)
2. Numbered next actions (1-3 items)
3. Risk warnings if any
4. Suggested checklist items if relevant

Keep responses concise, practical, and focused on pet travel requirements for China entry.`;

    // Use OpenAI API or fallback to mock response
    let response;

    if (process.env.OPENAI_API_KEY) {
      response = await callOpenAI(systemPrompt, messages);
    } else {
      response = generateMockResponse(messages, appContext);
    }

    res.json({ response });
  } catch (error) {
    console.error('Error processing chat request:', error);
    res.status(500).json({
      error: 'Failed to process request',
      message: 'Please try again later'
    });
  }
});

async function callOpenAI(systemPrompt, messages) {
  const { OpenAI } = await import('openai');
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.slice(-10), // Limit conversation history
    ],
    max_tokens: 500,
    temperature: 0.7,
  });

  return completion.choices[0].message.content;
}

function generateMockResponse(messages, appContext) {
  const lastUserMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';

  // Simple keyword-based responses
  if (lastUserMessage.includes('证件') || lastUserMessage.includes('documents')) {
    return `从加拿大带狗回国需要以下主要证件：

1. 狂犬病疫苗接种证明（至少30天前接种）
2. 出境健康证明（需CFIA认证）
3. 微芯片植入证明（ISO标准）
4. 航空公司宠物预订确认

下一步：联系兽医预约健康检查，确认所有文件在有效期内。`;
  }

  if (lastUserMessage.includes('加航') || lastUserMessage.includes('air canada')) {
    return `加航宠物托运注意事项：

1. 客舱随行：宠物+航空箱总重≤10kg
2. 托运：根据季节有温度限制
3. 需提前48小时确认舱温
4. 必须使用IATA标准航空箱

风险提示：夏季6-8月可能因高温停运。建议提前致电确认。`;
  }

  if (lastUserMessage.includes('航空箱') || lastUserMessage.includes('crate') || lastUserMessage.includes('kg')) {
    const weight = appContext?.dogWeight ? `（${appContext.dogWeight}kg）` : '';
    return `航空箱选择建议${weight}：

1. 测量体长+耳高，选择大于犬只10cm的尺寸
2. 必须符合IATA标准，有通风和固定门
3. 提前2-3周让宠物熟悉航空箱
4. 准备吸水垫和不可翻倒的水碗

推荐：Petmate or Vari Kennel品牌`;
  }

  if (lastUserMessage.includes('下一步') || lastUserMessage.includes('next') || lastUserMessage.includes('what')) {
    const stage = appContext?.progressStage || '规划阶段';
    const checklist = appContext?.checklistCompletion || 0;

    let nextSteps = '';
    if (checklist < 50) {
      nextSteps = `1. 设置出发日期以追踪进度\n2. 联系兽医预约狂犬病疫苗接种\n3. 查看航空公司宠物政策`;
    } else if (checklist < 75) {
      nextSteps = `1. 获取健康证明并提交CFIA认证\n2. 预订机票并确认宠物位置\n3. 购买IATA标准航空箱`;
    } else {
      nextSteps = `1. 最终检查所有文件有效期\n2. 准备喂食和遛狗计划\n3. 提前2-3小时到达机场`;
    }

    return `当前阶段：${stage}

下一步：
${nextSteps}

建议：定期检查航空公司官网，确认政策是否有更新。`;
  }

  return `感谢您的提问！

关于带宠物回国，我建议您：
1. 先设置出发日期，让我帮您追踪准备进度
2. 查看清单页面，了解需要的文件
3. 如有具体问题，欢迎随时询问！

请告诉我您的具体需求，我会提供更详细的帮助。`;
}

// Start server
app.listen(PORT, () => {
  console.log(`PawPass AI Backend running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Agent chat endpoint: http://localhost:${PORT}/api/agent/chat`);
  console.log(`Agent tasks endpoint: http://localhost:${PORT}/api/agent/tasks`);
  console.log(`Legacy AI chat endpoint: http://localhost:${PORT}/api/ai/chat`);
  console.log(`Flight status endpoint: http://localhost:${PORT}/api/flights/status`);
});

export default app;
