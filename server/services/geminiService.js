import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;

const getGenAI = () => {
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return genAI;
};

const getJsonModel = () => {
  return getGenAI().getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.3,
      maxOutputTokens: 8192,
    }
  });
};

const getTextModel = () => {
  return getGenAI().getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 4096,
    }
  });
};

export const callGeminiJson = async (prompt) => {
  const model = getJsonModel();
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    text = text.replace(/```(?:json)?\n?/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (err) {
    console.error("Primary JSON parse failed, retrying...", err);
    try {
      const retryPrompt = `${prompt}\n\nCRITICAL: Return ONLY valid JSON. No markdown, no explanation.`;
      const result = await model.generateContent(retryPrompt);
      const response = await result.response;
      let text = response.text();
      text = text.replace(/```(?:json)?\n?/g, '').replace(/```/g, '').trim();
      return JSON.parse(text);
    } catch (retryErr) {
      throw new Error('Failed to generate valid JSON from AI');
    }
  }
};

export const analyzePdf = async (base64File, extractionPrompt) => {
  const model = getJsonModel();
  const filePart = {
    inlineData: {
      data: base64File,
      mimeType: 'application/pdf'
    }
  };
  
  try {
    const result = await model.generateContent([extractionPrompt, filePart]);
    let text = result.response.text();
    text = text.replace(/```(?:json)?\n?/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (err) {
    console.error("Failed to analyze PDF with Gemini:", err);
    throw new Error("Failed to analyze PDF");
  }
};

export const generateHealthInsights = async (profile, scores) => {
  const prompt = `Act as India's top financial advisor. I am providing a user's financial profile and computed scores across 6 dimensions.
Profile: ${JSON.stringify(profile)}
Scores: ${JSON.stringify(scores)}

Return ONLY a JSON object with this exact structure:
{
  "overallInsight": "string",
  "grade": "A|B|C|D|F",
  "insights": [
    {
      "dimension": "string",
      "score": number,
      "insight": "string",
      "topPriority": number, // 1-10
      "actions": [
        { "title": "string", "detail": "string", "impact": "string", "urgency": "high|medium|low", "estimatedBenefit": "string" }
      ]
    }
  ],
  "celebrationMessage": "string",
  "nextMilestone": { "title": "string", "description": "string", "targetDate": "string" }
}`;
  return await callGeminiJson(prompt);
};

export const generateFireRoadmap = async (profile, goals) => {
  const prompt = `Act as an expert FIRE (Financial Independence, Retire Early) planner for India.
Profile: ${JSON.stringify(profile)}
Goals: ${JSON.stringify(goals)}

Return ONLY a JSON object with this exact structure:
{
  "fireNumber": number,
  "currentCorpus": number,
  "monthlyGap": number,
  "projectedRetirementAge": number,
  "confidenceScore": number, // percentage
  "yearlyProjections": [
    { "year": number, "corpus": number, "sipAmount": number, "allocation": { "equity": number, "debt": number, "gold": number }, "milestone": "string" }
  ],
  "sipBreakdown": [
    { "fundCategory": "string", "monthlyAmount": number, "rationale": "string", "suggestedFunds": [{ "name": "string", "expenseRatio": "string" }] }
  ],
  "riskAdjustment": "string",
  "keyAssumptions": ["string"]
}`;
  return await callGeminiJson(prompt);
};

export const generateTaxAnalysis = async (taxData, profile) => {
  const prompt = `Act as an expert Indian Chartered Accountant for FY2025-26.
Tax Data: ${JSON.stringify(taxData)}
Profile: ${JSON.stringify(profile)}

Return ONLY a JSON object with this exact structure:
{
  "oldRegime": {
    "taxableIncome": number,
    "totalDeductions": number,
    "breakdownOfDeductions": [{ "section": "string", "amount": number, "description": "string" }],
    "taxSlabs": [{ "slab": "string", "rate": "string", "taxAmount": number }],
    "totalTax": number,
    "effectiveRate": number
  },
  "newRegime": {
    "taxableIncome": number,
    "totalDeductions": number,
    "breakdownOfDeductions": [{ "section": "string", "amount": number, "description": "string" }],
    "taxSlabs": [{ "slab": "string", "rate": "string", "taxAmount": number }],
    "totalTax": number,
    "effectiveRate": number
  },
  "recommendation": {
    "betterRegime": "old|new",
    "annualSaving": number,
    "reasoning": "string",
    "switchTiming": "string"
  },
  "missedDeductions": [
    { "item": "string", "section": "string", "eligibleAmount": number, "taxSaving": number, "howToClaimNow": "string" }
  ],
  "advanceTaxSchedule": [
    { "quarter": "string", "dueDate": "string", "amount": number, "cumulative": number }
  ],
  "investmentRecommendations": [
    { "section": "string", "currentInvestment": number, "maxLimit": number, "additionalToInvest": number, "suggestedInstruments": ["string"] }
  ]
}`;
  return await callGeminiJson(prompt);
};

export const extractForm16Data = async (pdfBase64) => {
  const prompt = `Extract Indian Form 16 data from this PDF for FY2025-26.
Return ONLY a JSON object with this exact structure:
{
  "employerName": "string",
  "employeePAN": "string",
  "financialYear": "string",
  "grossSalary": number,
  "hra": number,
  "otherAllowances": number,
  "standardDeduction": number,
  "professionalTax": number,
  "section80C": number,
  "section80D": number,
  "homeLoanInterest": number,
  "otherDeductions": number,
  "taxableIncome": number,
  "tdsDeducted": number,
  "form12BB": boolean
}`;
  return await analyzePdf(pdfBase64, prompt);
};

export const generatePortfolioXRay = async (holdings, profile) => {
  const prompt = `Act as an expert Indian Mutual Fund analyst.
Holdings: ${JSON.stringify(holdings)}
Profile: ${JSON.stringify(profile)}

Return ONLY a JSON object with this exact structure:
{
  "summary": { "totalInvested": number, "currentValue": number, "absoluteReturn": number, "xirr": number, "overallRating": number },
  "assetAllocation": {
    "current": { "equity": number, "debt": number, "gold": number, "international": number },
    "recommended": { "equity": number, "debt": number, "gold": number, "international": number },
    "deviation": "string"
  },
  "holdings": [
    { "schemeName": "string", "category": "string", "investedAmount": number, "currentValue": number, "absoluteReturn": number, "xirrContribution": number, "rating": number, "recommendation": "hold|increase|decrease|switch", "reason": "string", "alternativeFund": "string" }
  ],
  "overlapInsights": {
    "highestOverlapPair": { "fund1": "string", "fund2": "string", "overlap": number },
    "redundantFunds": ["string"],
    "overlapImpact": "string"
  },
  "expenseRatioDrag": { "weightedAvgExpenseRatio": number, "annualDragAmount": number, "10YearDragAmount": number, "optimization": "string" },
  "rebalancingPlan": {
    "urgency": "immediate|within-3-months|optional",
    "steps": [{ "step": number, "action": "sell|buy|switch", "fund": "string", "amount": number, "reason": "string", "newFund": "string" }],
    "targetAllocation": { "largeCapIndex": number, "midCap": number, "smallCap": number, "international": number, "debt": number, "gold": number }
  },
  "sipOptimization": {
    "totalCurrentSip": number, "recommendedSip": number,
    "sipChanges": [{ "fund": "string", "action": "increase|decrease|stop|continue", "newAmount": number }]
  }
}`;
  return await callGeminiJson(prompt);
};

export const generateLifeEventPlan = async (eventType, eventData, profile) => {
  const prompt = `Act as a top financial planner dealing with a major life event for an Indian client.
Event Type: ${eventType}
Event Data: ${JSON.stringify(eventData)}
Profile: ${JSON.stringify(profile)}

Return ONLY a JSON object with this exact structure:
{
  "eventSummary": "string",
  "keyNumber": { "label": "string", "value": "string", "description": "string" },
  "immediateActions": [{ "priority": number, "action": "string", "detail": "string", "amount": number, "deadline": "Today|This week|This month", "impact": "string" }],
  "within30Days": [{ "priority": number, "action": "string", "detail": "string", "amount": number, "deadline": "string", "impact": "string" }],
  "within6Months": [{ "priority": number, "action": "string", "detail": "string", "amount": number, "deadline": "string", "impact": "string" }],
  "taxImplications": { "summary": "string", "items": [{ "point": "string", "amount": number, "section": "string" }] },
  "commonMistakes": ["string"],
  "motivationalNote": "string"
}`;
  return await callGeminiJson(prompt);
};

export const generateCouplesplan = async (partner1Profile, partner2Profile, jointGoals) => {
  const prompt = `Act as an expert joint financial planner for an Indian couple.
Partner 1: ${JSON.stringify(partner1Profile)}
Partner 2: ${JSON.stringify(partner2Profile)}
Joint Goals: ${JSON.stringify(jointGoals)}

Return ONLY a JSON object with this exact structure:
{
  "combinedSnapshot": { "totalIncome": number, "totalExpenses": number, "totalEMIs": number, "totalInvestableAmount": number, "combinedNetWorth": number, "netWorthGrowthTarget": number },
  "hraOptimization": { "recommendation": "string", "whoToClaimWith": "Partner 1|Partner 2|Both", "annualSaving": number, "reasoning": "string" },
  "sipSplitStrategy": [{ "goal": "string", "totalMonthlyRequired": number, "partner1Amount": number, "partner2Amount": number, "partner1FundSuggestion": "string", "partner2FundSuggestion": "string", "taxReason": "string" }],
  "npsStrategy": { "partner1Contribution": number, "partner2Contribution": number, "combinedTaxSaving": number, "reasoning": "string" },
  "insuranceOptimization": {
    "termInsurance": [{ "partner": "string", "currentCover": number, "recommendedCover": number, "gap": number }],
    "healthInsurance": { "recommendation": "string", "suggestedCover": number, "estimatedPremium": number, "currentGap": number }
  },
  "joint80DOptimization": { "currentClaim": number, "maxPossible": number, "additionalSaving": number, "steps": ["string"] },
  "emergencyFundStrategy": { "combinedTarget": number, "currentAmount": number, "whoHoldsWhat": "string", "monthlyTopUp": number },
  "netWorthTracker": { "combined": [number], "partner1Contribution": [number], "partner2Contribution": [number], "1yearTarget": number, "5yearTarget": number, "10yearTarget": number },
  "keyConversationsToHave": ["string"]
}`;
  return await callGeminiJson(prompt);
};
