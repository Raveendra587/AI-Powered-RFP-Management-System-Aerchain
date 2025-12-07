const OpenAI = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const callOpenAI = async (prompt, jsonSchema) => {
    /*
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview", 
            response_format: { type: "json_object" },
            messages: [
                { role: "system", content: `You are a helpful assistant designed to output JSON that strictly conforms to this schema: ${JSON.stringify(jsonSchema)}` }, 
                { role: "user", content: prompt }
            ],
            // Use jsonSchema in the prompt to enforce strict output formatting
        });
        return JSON.parse(response.choices[0].message.content || '{}');
    } catch (error) {
        console.error("OpenAI API Error:", error.message);
        throw new Error("AI call failed.");
    }
    */
};

/**
 * 1. AI: Natural Language to Structured RFP
 * @param {string} naturalLanguageInput 
 * @returns {object} Structured RFP object
 */
exports.createStructuredRFP = async (naturalLanguageInput) => {
    console.log("AI: Creating Structured RFP from text...");
    
    const mockData = {
        title: "Procurement of Office IT Hardware",
        budget_total: 50000,
        delivery_days: 30,
        payment_terms: "Net 30",
        warranty_min: 1,
        requirements: [
            { item: "Laptops", quantity: 20, specs: "16GB RAM, 512GB SSD, i5 or equivalent" },
            { item: "Monitors", quantity: 15, specs: "27-inch, 1440p resolution" }
        ]
    };
    return mockData;
    
};

/**
 * 2. AI: Parse Messy Vendor Response
 * @param {string} rawText 
 * @param {object} rfpRequirements 
 * @returns {object} Structured Proposal data
 */
exports.parseVendorResponse = async (rawText, rfpRequirements) => {
    console.log("AI: Parsing messy vendor response into structured data...");
    
    const mockData = {
        total_price_quote: 48500,
        proposed_delivery_days: 28,
        payment_terms_offered: 'Net 45', 
        line_items: [
            { item: "Laptops", price_unit: 1800, price_total: 36000, warranty_years: 1 },
            { item: "Monitors", price_unit: 833.33, price_total: 12500, warranty_years: 2 }
        ],
        compliance_score: 90, // Placeholder score
        ai_summary: "Meets all core specs. Price is below budget. Only slight non-compliance is Net 45 instead of Net 30 payment term.",
    };
    return mockData;
   
};


/**
 * 3. AI: Comparison and Recommendation
 * @param {object} rfp 
 * @param {Array<object>} proposals 
 * @returns {object} Comparison results
 */
exports.generateComparison = async (rfp, proposals) => {
    console.log("AI: Generating comparison and final recommendation...");
    
    const proposalScores = proposals.map((p, index) => {
        const score = 85 + (index * 5);
        const summary = score > 90 
            ? "Excellent compliance and favorable pricing." 
            : "Good compliance, but delivery time is slightly longer than required.";
        
        return {
            vendor_id: p.vendor_id,
            compliance_score: score,
            summary: summary,
        };
    });

    const recommendationVendor = proposals.find(p => p.vendor_id === proposalScores[proposalScores.length - 1].vendor_id);

    return {
        recommendation_vendor_id: recommendationVendor ? recommendationVendor.vendor_id : proposals[0].vendor_id,
        recommendation_reason: `Vendor ${recommendationVendor ? recommendationVendor.vendor_name : 'A'} is recommended due to the highest compliance score (${proposalScores[proposalScores.length - 1].compliance_score}%) and the best overall value proposition compared to the stringent RFP requirements.`,
        proposal_scores: proposalScores,
    };
    
};