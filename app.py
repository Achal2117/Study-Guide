import os
import json
from flask import Flask, render_template, request, jsonify
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY')
if GOOGLE_API_KEY:
    genai.configure(api_key=GOOGLE_API_KEY)


@app.route('/')
def index():
    return render_template('index.html')

@app.route('/generate_roadmap', methods=['POST'])
def generate_roadmap():
    if not GOOGLE_API_KEY:
        return jsonify({'error': 'Google API Key not configured. Please set GOOGLE_API_KEY in .env file.'}), 500

    data = request.json
    goal = data.get('goal')

    if not goal:
        return jsonify({'error': 'Goal is required'}), 400

    try:
        model = genai.GenerativeModel(
            'gemini-2.5-flash',
            generation_config={"response_mime_type": "application/json"}
        )

        prompt = f"""
        Create a detailed learning roadmap for the following goal: "{goal}".
        
        Follow this specific JSON schema:
        {{
            "title": "Roadmap Title",
            "description": "Brief description",
            "steps": [
                {{
                    "title": "Step Title",
                    "description": "What to learn",
                    "resources": [
                        {{ "name": "Resource Name", "url": "URL" }}
                    ]
                }}
            ]
        }}
        """
        print(prompt)
        response = model.generate_content(prompt)
        text = response.text.strip()
        

        if text.startswith('```json'):
            text = text[7:]
        if text.startswith('```'):
            text = text[3:]
        if text.endswith('```'):
            text = text[:-3]
        
        print(f"LLM Response :- {text}\n")
        try:
            roadmap = json.loads(text)
            print(f"Structured Response {roadmap}\n")
            return jsonify(roadmap)
        except json.JSONDecodeError:
            print(f"JSON Decode Error. Raw text received: {text}")
            return jsonify({'error': 'Failed to decode AI response'}), 500

    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Error generating roadmap: {e}")
        return jsonify({'error': f'Failed to generate roadmap: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=True)