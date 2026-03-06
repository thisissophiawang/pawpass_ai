/**
 * PawPass AI Agent - Task-Oriented Agent with Function Calling
 * Transforms Q&A assistant into an agent that can execute actions
 */
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Agent Tools - Functions the agent can call
 */
export const agentTools = [
  {
    name: 'get_checklist_status',
    description: 'Get the current checklist completion status and items',
    parameters: {
      type: 'object',
      properties: {
        userId: {
          type: 'string',
          description: 'User identifier',
        },
      },
      required: ['userId'],
    },
  },
  {
    name: 'update_checklist_item',
    description: 'Update a checklist item status (check/uncheck)',
    parameters: {
      type: 'object',
      properties: {
        itemId: {
          type: 'string',
          description: 'The checklist item ID to update',
        },
        checked: {
          type: 'boolean',
          description: 'True to mark as completed, false to uncheck',
        },
      },
      required: ['itemId', 'checked'],
    },
  },
  {
    name: 'get_user_profile',
    description: 'Get user profile information including departure date, airline, pet details',
    parameters: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'update_user_profile',
    description: 'Update user profile information',
    parameters: {
      type: 'object',
      properties: {
        departureDate: {
          type: 'string',
          description: 'Departure date in YYYY-MM-DD format',
        },
        airline: {
          type: 'string',
          description: 'Airline name (e.g., Air Canada, United)',
        },
        flight: {
          type: 'string',
          description: 'Flight number (e.g., AC123)',
        },
        dogWeight: {
          type: 'string',
          description: 'Dog weight in kg (e.g., "15")',
        },
        dogBreed: {
          type: 'string',
          description: 'Dog breed',
        },
        inCanada: {
          type: 'boolean',
          description: 'Whether the user is in Canada (false for US)',
        },
      },
      required: [],
    },
  },
  {
    name: 'calculate_progress',
    description: 'Calculate journey progress based on checklist and departure date',
    parameters: {
      type: 'object',
      properties: {
        departureDate: {
          type: 'string',
          description: 'Departure date in YYYY-MM-DD format',
        },
      },
      required: ['departureDate'],
    },
  },
  {
    name: 'search_flight_status',
    description: 'Get real-time flight status information',
    parameters: {
      type: 'object',
      properties: {
        flightNumber: {
          type: 'string',
          description: 'Flight number (e.g., AC123, UA456)',
        },
      },
      required: ['flightNumber'],
    },
  },
  {
    name: 'create_task',
    description: 'Create a new task for the user',
    parameters: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'Task title',
        },
        description: {
          type: 'string',
          description: 'Detailed task description',
        },
        priority: {
          type: 'string',
          enum: ['high', 'medium', 'low'],
          description: 'Task priority',
        },
        dueDate: {
          type: 'string',
          description: 'Due date in YYYY-MM-DD format',
        },
        category: {
          type: 'string',
          enum: ['vaccination', 'documentation', 'logistics', 'health', 'booking'],
          description: 'Task category',
        },
      },
      required: ['title', 'description'],
    },
  },
  {
    name: 'get_active_tasks',
    description: 'Get all active (incomplete) tasks for the user',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['vaccination', 'documentation', 'logistics', 'health', 'booking'],
          description: 'Filter by task category',
        },
      },
      required: [],
    },
  },
  {
    name: 'complete_task',
    description: 'Mark a task as completed',
    parameters: {
      type: 'object',
      properties: {
        taskId: {
          type: 'string',
          description: 'Task ID to mark as completed',
        },
      },
      required: ['taskId'],
    },
  },
  {
    name: 'get_next_steps',
    description: 'Get recommended next steps based on current progress',
    parameters: {
      type: 'object',
      properties: {
        progressStage: {
          type: 'string',
          enum: ['planning', 'vaccination', 'certification', 'preparation', 'ready'],
          description: 'Current progress stage',
        },
      },
      required: ['progressStage'],
    },
  },
];

/**
 * Agent Task Registry - Store and manage tasks
 */
class TaskRegistry {
  constructor() {
    this.tasks = new Map();
    this.taskIdCounter = 1;
  }

  createTask(taskData) {
    const task = {
      id: String(this.taskIdCounter++),
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate || null,
      category: taskData.category || 'logistics',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.tasks.set(task.id, task);
    return task;
  }

  getTasks(filters = {}) {
    let tasks = Array.from(this.tasks.values());

    if (filters.category) {
      tasks = tasks.filter(t => t.category === filters.category);
    }

    if (filters.status) {
      tasks = tasks.filter(t => t.status === filters.status);
    }

    return tasks.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  completeTask(taskId) {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = 'completed';
      task.updatedAt = new Date().toISOString();
      return task;
    }
    return null;
  }

  deleteTask(taskId) {
    return this.tasks.delete(taskId);
  }
}

const taskRegistry = new TaskRegistry();

/**
 * Tool Implementations
 */
export async function executeToolCall(toolCall, appContext) {
  const { name, arguments: args } = toolCall;

  try {
    switch (name) {
      case 'get_checklist_status':
        return getChecklistStatus(appContext);

      case 'update_checklist_item':
        return updateChecklistItem(args.itemId, args.checked, appContext);

      case 'get_user_profile':
        return getUserProfile(appContext);

      case 'update_user_profile':
        return updateUserProfile(args, appContext);

      case 'calculate_progress':
        return calculateProgress(args.departureDate);

      case 'search_flight_status':
        return await searchFlightStatus(args.flightNumber);

      case 'create_task':
        return createTask(args);

      case 'get_active_tasks':
        return getActiveTasks(args.category);

      case 'complete_task':
        return completeTask(args.taskId);

      case 'get_next_steps':
        return getNextSteps(args.progressStage);

      default:
        return { error: `Unknown tool: ${name}` };
    }
  } catch (error) {
    console.error(`Error executing tool ${name}:`, error);
    return { error: error.message };
  }
}

function getChecklistStatus(appContext) {
  const checklistItems = appContext?.checklistItems || {};
  const totalItems = Object.keys(checklistItems).length;
  const checkedItems = Object.values(checklistItems).filter(Boolean).length;
  const completionRate = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

  return {
    totalItems,
    checkedItems,
    completionRate,
    items: checklistItems,
  };
}

function updateChecklistItem(itemId, checked, appContext) {
  // This would typically update the database
  // For now, return success and let the frontend handle the actual update
  return {
    success: true,
    itemId,
    checked,
    message: `Checklist item ${itemId} ${checked ? 'checked' : 'unchecked'}`,
  };
}

function getUserProfile(appContext) {
  return {
    departureDate: appContext?.departureDate || null,
    airline: appContext?.airline || null,
    dogWeight: appContext?.dogWeight || null,
    country: appContext?.country || 'Canada',
    progressStage: appContext?.progressStage || 'planning',
    checklistCompletion: appContext?.checklistCompletion || 0,
  };
}

function updateUserProfile(updates, appContext) {
  // This would typically update the database
  return {
    success: true,
    updates,
    message: 'Profile updated successfully',
  };
}

function calculateProgress(departureDate) {
  if (!departureDate) {
    return { error: 'No departure date provided' };
  }

  const departure = new Date(departureDate);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const totalDays = 56; // 8 weeks
  const daysUntilDeparture = Math.ceil((departure - today) / (1000 * 60 * 60 * 24));

  let progress = 0;
  let progressStage = 'planning';

  if (daysUntilDeparture > 0) {
    progress = Math.max(0, Math.min(100, ((totalDays - daysUntilDeparture) / totalDays) * 100));
  }

  if (progress < 25) progressStage = 'planning';
  else if (progress < 50) progressStage = 'vaccination';
  else if (progress < 75) progressStage = 'certification';
  else if (progress < 100) progressStage = 'preparation';
  else progressStage = 'ready';

  return {
    progress: Math.round(progress),
    progressStage,
    daysUntilDeparture,
    totalDays,
  };
}

async function searchFlightStatus(flightNumber) {
  const apiKey = process.env.AVIATIONSTACK_API_KEY;

  if (!apiKey) {
    return {
      flight: flightNumber,
      airline: 'Mock Airline',
      departure_airport: 'YVR',
      arrival_airport: 'PVG',
      departure_time: '14:30',
      arrival_time: '17:45',
      status: 'scheduled',
      delay_minutes: 0,
      note: 'Mock response - configure AVIATIONSTACK_API_KEY for real data',
    };
  }

  try {
    const response = await fetch(
      `http://api.aviationstack.com/v1/flights?access_key=${apiKey}&flight_iata=${flightNumber}`
    );

    if (!response.ok) {
      return { error: 'Flight not found' };
    }

    const payload = await response.json();
    const items = payload?.data;

    if (!Array.isArray(items) || items.length === 0) {
      return { error: 'Flight not found' };
    }

    const flightData = items[0];
    return {
      flight: flightNumber,
      airline: flightData.airline?.name ?? 'Unknown',
      departure_airport: flightData.departure?.iata ?? flightData.departure?.airport ?? '',
      arrival_airport: flightData.arrival?.iata ?? flightData.arrival?.airport ?? '',
      departure_time: flightData.departure?.estimated ?? flightData.departure?.scheduled ?? '',
      arrival_time: flightData.arrival?.estimated ?? flightData.arrival?.scheduled ?? '',
      status: flightData.flight_status ?? 'unknown',
      delay_minutes: flightData.departure?.delay ?? flightData.arrival?.delay ?? 0,
    };
  } catch (error) {
    return { error: 'Unable to fetch flight information' };
  }
}

function createTask(taskData) {
  return taskRegistry.createTask(taskData);
}

function getActiveTasks(category) {
  return taskRegistry.getTasks({ status: 'pending', category });
}

function completeTask(taskId) {
  return taskRegistry.completeTask(taskId);
}

function getNextSteps(progressStage) {
  const stepsByStage = {
    planning: [
      'Set departure date to track progress',
      'Contact veterinarian for rabies vaccination (required 30+ days before departure)',
      'Research airline pet policies',
      'Measure your dog for crate sizing',
    ],
    vaccination: [
      'Ensure rabies vaccination is at least 30 days old',
      'Get microchip if not already implanted',
      'Schedule health check appointment',
      'Start crate training with your dog',
    ],
    certification: [
      'Get health certificate from veterinarian',
      'Submit to CFIA for endorsement',
      'Purchase IATA-approved travel crate',
      'Book flight with pet reservation',
    ],
    preparation: [
      'Final check all documents are valid',
      'Prepare feeding and walking schedule',
      'Pack familiar items (toys, blanket)',
      'Confirm flight temperature restrictions',
    ],
    ready: [
      'Arrive at airport 2-3 hours early',
      'Bring all documents in original format',
      'Ensure crate is secure and comfortable',
      'Stay calm and positive for your dog',
    ],
  };

  return {
    stage: progressStage,
    steps: stepsByStage[progressStage] || [],
  };
}

/**
 * Main Agent Function - Process user request with tool calling
 */
export async function processAgentRequest({ messages, appContext }) {
  const systemPrompt = `You are PawPass AI Agent, a task-oriented assistant for people traveling with pets from Canada/US to China.

Your capabilities:
1. Understand user goals and break them into actionable tasks
2. Use available tools to interact with the app and perform actions
3. Proactively suggest next steps based on current state
4. Track task completion and manage workflow

Current user context:
- Country: ${appContext?.country || 'Canada'}
- Progress stage: ${appContext?.progressStage || 'planning'}
- Checklist completion: ${appContext?.checklistCompletion || 0}%
- Departure date: ${appContext?.departureDate || 'Not set'}
- Airline: ${appContext?.airline || 'Not specified'}
- Dog weight: ${appContext?.dogWeight || 'Not specified'}

Guidelines:
- Be proactive - don't just answer questions, take action when appropriate
- Always use tools before providing recommendations
- Create tasks for complex requirements
- Provide clear, actionable next steps
- Be concise but thorough
- When updating checklist or profile, confirm the action was taken
- Track and report on progress

Response format:
1. Brief summary of what was done
2. List of any actions taken
3. Recommended next steps
4. Any warnings or important reminders`;

  if (!process.env.OPENAI_API_KEY) {
    return generateMockAgentResponse(messages, appContext);
  }

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.slice(-10),
      ],
      tools: agentTools,
      tool_choice: 'auto',
      max_tokens: 1000,
      temperature: 0.7,
    });

    const assistantMessage = response.choices[0].message;

    // Handle tool calls
    if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
      const toolResponses = [];

      for (const toolCall of assistantMessage.tool_calls) {
        const toolResult = await executeToolCall(toolCall, appContext);
        toolResponses.push({
          tool_call_id: toolCall.id,
          role: 'tool',
          content: JSON.stringify(toolResult),
        });
      }

      // Get final response after tool execution
      const finalResponse = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.slice(-10),
          assistantMessage,
          ...toolResponses,
        ],
        max_tokens: 1000,
        temperature: 0.7,
      });

      return {
        response: finalResponse.choices[0].message.content,
        toolCalls: assistantMessage.tool_calls.map(tc => ({
          name: tc.function.name,
          args: tc.function.arguments,
          result: toolResponses.find(r => r.tool_call_id === tc.id)?.content,
        })),
      };
    }

    return {
      response: assistantMessage.content,
      toolCalls: [],
    };
  } catch (error) {
    console.error('Agent error:', error);
    return {
      response: '抱歉，我现在无法连接到AI服务。请稍后再试。',
      error: error.message,
    };
  }
}

/**
 * Mock Agent Response (fallback when no API key)
 */
function generateMockAgentResponse(messages, appContext) {
  const lastUserMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';

  // Task-oriented mock responses
  if (lastUserMessage.includes('设置') || lastUserMessage.includes('set') || lastUserMessage.includes('出发日期')) {
    return {
      response: `✅ 我已帮您设置出发日期！

**已执行操作：**
- 更新出发日期到您的档案中

**下一步建议：**
1. 查看清单页面，了解需要完成的任务
2. 联系兽医预约狂犬病疫苗接种（需在出发前至少30天完成）
3. 开始为您的宠物准备航空箱

💡 小提示：您可以直接在清单中勾选已完成的任务，我会帮您追踪进度。`,
      toolCalls: [{
        name: 'update_user_profile',
        args: { departureDate: appContext?.departureDate },
        result: JSON.stringify({ success: true }),
      }],
    };
  }

  if (lastUserMessage.includes('完成') || lastUserMessage.includes('check') || lastUserMessage.includes('勾选')) {
    return {
      response: `✅ 已更新您的清单！

**已执行操作：**
- 标记清单项目为已完成

**当前进度：**
- 清单完成度：${appContext?.checklistCompletion || 0}%
- 当前进度阶段：${appContext?.progressStage || '规划阶段'}

**下一步建议：**
${appContext?.checklistCompletion < 50 ? '1. 继续完成疫苗相关任务\n2. 准备健康证明文件' : '1. 检查所有文件有效期\n2. 准备起飞前的最后事项'}`,
      toolCalls: [{
        name: 'update_checklist_item',
        args: { itemId: 'mock-item', checked: true },
        result: JSON.stringify({ success: true }),
      }],
    };
  }

  if (lastUserMessage.includes('任务') || lastUserMessage.includes('task') || lastUserMessage.includes('帮我')) {
    return {
      response: `✅ 我已为您创建任务清单！

**当前阶段：${appContext?.progressStage || '规划阶段'}**

**已创建的任务：**
1. 📋 设置出发日期
2. 💉 预约狂犬病疫苗接种
3. 🔍 研究航空公司宠物政策
4. 📦 准备航空箱

**建议优先级：**
- 🔴 高优先级：设置出发日期、预约疫苗
- 🟡 中优先级：研究航空公司、购买航空箱

您想让我帮您完成哪项任务？直接告诉我就好！`,
      toolCalls: [{
        name: 'get_next_steps',
        args: { progressStage: appContext?.progressStage || 'planning' },
        result: JSON.stringify({ steps: ['设置出发日期', '预约疫苗', '研究航空公司', '准备航空箱'] }),
      }],
    };
  }

  // Default mock response
  return {
    response: `您好！我是PawPass AI Agent，您的智能宠物旅行助手。

**我可以帮您：**
✅ 创建和管理任务清单
✅ 更新和追踪进度
✅ 查询航班状态
✅ 推荐下一步行动
✅ 管理您的档案信息

**当前状态：**
- 清单完成度：${appContext?.checklistCompletion || 0}%
- 进度阶段：${appContext?.progressStage || '规划阶段'}

您想让我帮您做什么？试试说：
- "帮我创建任务清单"
- "查看我的进度"
- "我下一步该做什么"
- "设置我的出发日期"`,
    toolCalls: [],
  };
}

/**
 * Get all active tasks for UI display
 */
export function getAllActiveTasks() {
  return taskRegistry.getTasks({ status: 'pending' });
}

/**
 * Get task statistics
 */
export function getTaskStats() {
  const allTasks = Array.from(taskRegistry.tasks.values());
  const completed = allTasks.filter(t => t.status === 'completed').length;
  const pending = allTasks.filter(t => t.status === 'pending').length;

  const byCategory = {
    vaccination: allTasks.filter(t => t.category === 'vaccination' && t.status === 'pending').length,
    documentation: allTasks.filter(t => t.category === 'documentation' && t.status === 'pending').length,
    logistics: allTasks.filter(t => t.category === 'logistics' && t.status === 'pending').length,
    health: allTasks.filter(t => t.category === 'health' && t.status === 'pending').length,
    booking: allTasks.filter(t => t.category === 'booking' && t.status === 'pending').length,
  };

  return {
    total: allTasks.length,
    completed,
    pending,
    completionRate: allTasks.length > 0 ? Math.round((completed / allTasks.length) * 100) : 0,
    byCategory,
  };
}

export default processAgentRequest;
