import os
import json
from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def analyze_bug(title, description, stack_trace=None):

    prompt = f"""
    Analyze this software bug carefully.

    Title: {title}
    Description: {description}
    Stack Trace: {stack_trace}

    Return only valid JSON with these fields:

    {{
        "category": "Bug category",
        "severity": "low/medium/high/critical",
        "priority": "P1/P2/P3/P4",
        "fix_suggestions": [
            "suggestion 1",
            "suggestion 2"
        ],
        "suggested_team": "Backend/Frontend/Database/DevOps",
        "suggested_role": "Recommended developer role"
    }}

    Rules:
    - Do not guess missing technical details.
    - Choose the team based on available evidence.
    - If insufficient information, return "Unknown".
    - P1 means highest priority and P4 means lowest priority.
    - Return valid JSON only.
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    return json.loads(response.text)
