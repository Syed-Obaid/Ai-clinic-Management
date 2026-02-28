const axios = require('axios');

const analyzeSymptoms = async (symptoms, age, gender) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your_gemini_api_key') {
            throw new Error('API Key missing');
        }

        const prompt = `As a medical AI assistant, analyze these symptoms:
    Symptoms: ${symptoms}
    Patient: ${age} years old, ${gender}
    Provide a JSON response with:
    1. possibleConditions (array)
    2. riskLevel (Low/Moderate/High/Critical)
    3. suggestedTests (array)
    4. advice (string)`;

        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
            {
                contents: [{ parts: [{ text: prompt }] }]
            }
        );

        const aiText = response.data.candidates[0].content.parts[0].text;
        // Attempt to parse JSON from AI response
        const jsonMatch = aiText.match(/\{[\s\S]*\}/);
        return jsonMatch ? JSON.parse(jsonMatch[0]) : fallbackResponse(symptoms);
    } catch (error) {
        console.error('AI Service Error:', error.message);
        return fallbackResponse(symptoms);
    }
};

const explainPrescription = async (medicines, instructions) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your_gemini_api_key') {
            throw new Error('API Key missing');
        }

        const prompt = `Explain these medicines and instructions in simple terms:
    Medicines: ${JSON.stringify(medicines)}
    Instructions: ${instructions}
    Provide: 
    1. simpleExplanation
    2. sideEffects (optional)
    3. lifestyleAdvice`;

        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
            {
                contents: [{ parts: [{ text: prompt }] }]
            }
        );

        const aiText = response.data.candidates[0].content.parts[0].text;
        return { aiResponse: aiText };
    } catch (error) {
        console.error('AI Service Error:', error.message);
        return { aiResponse: 'Unable to generate AI explanation at this moment. Please follow the instructions provided by your doctor.' };
    }
};

const fallbackResponse = (symptoms) => {
    return {
        possibleConditions: ['Common Cold', 'Flu', 'General Fatigue'],
        riskLevel: 'Low',
        suggestedTests: ['Complete Blood Count (CBC)', 'Rest'],
        advice: 'Please consult a physical doctor for an accurate diagnosis. This is an automated fallback response.'
    };
};

module.exports = { analyzeSymptoms, explainPrescription };
